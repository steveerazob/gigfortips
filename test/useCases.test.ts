/// <reference types="node" />
import type { CancelReason, ReleaseReason } from "@/domain/entities/Gig";
import type { AuthRepository } from "@/domain/repositories/AuthRepository";
import type { GigRepository } from "@/domain/repositories/GigRepository";
import { ok } from "@/domain/result";
import {
    makeLogin,
    makeRegister,
    makeResetPassword,
    makeVerifyEmail,
} from "@/domain/usecases/auth";
import {
    makeCancelGig,
    makeRateGig,
    makeReleaseGig,
} from "@/domain/usecases/gigs";
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { untouchable } from "./fakes";

const noAuth = () => untouchable<AuthRepository>("auth");

const fields = (result: { ok: boolean; error?: unknown }) => {
  const error = result.error as { issues?: { field: string }[] } | undefined;
  return result.ok ? [] : (error?.issues ?? []).map((issue) => issue.field);
};

describe("creating an account", () => {
  const valid = {
    email: "student@student.keiseruniversity.edu",
    password: "a".repeat(8),
    displayName: "Armand",
  };

  it("checks the password from 8 characters", async () => {
    const register = makeRegister(noAuth());
    assert.deepEqual(
      fields(await register({ ...valid, password: "a".repeat(7) })),
      ["password"],
    );
  });

  it("checks the name from 2 to 40 characters, without the spaces around it", async () => {
    const register = makeRegister(noAuth());
    for (const displayName of ["A", "  A  ", "a".repeat(41)]) {
      assert.deepEqual(
        fields(await register({ ...valid, displayName })),
        ["displayName"],
        `"${displayName}"`,
      );
    }
  });

  it("sends clean data when everything is right", async () => {
    let received: unknown = null;
    const auth = {
      register: async (input: unknown) => {
        received = input;
        return ok({ email: "student@student.keiseruniversity.edu" });
      },
    } as unknown as AuthRepository;

    for (const displayName of ["Al", "a".repeat(40)]) {
      const result = await makeRegister(auth)({
        email: "  Student@Student.KeiserUniversity.edu ",
        password: valid.password,
        displayName: `  ${displayName}  `,
      });
      assert.ok(result.ok, displayName);
      assert.deepEqual(received, {
        email: "student@student.keiseruniversity.edu",
        password: valid.password,
        displayName,
      });
    }
  });
});

describe("signing in", () => {
  it("does not call the server with an empty field", async () => {
    const login = makeLogin(noAuth());
    assert.deepEqual(fields(await login({ email: "  ", password: "" })), [
      "email",
      "password",
    ]);
  });
});

describe("typing the 6-digit email code", () => {
  it("refuses anything that is not exactly 6 digits, without spending an attempt", async () => {
    const verify = makeVerifyEmail(noAuth());
    for (const code of ["", "12345", "1234567", "12a456", "12 456"]) {
      const result = await verify({ email: "a@b.edu", password: "x", code });
      assert.deepEqual(
        result,
        { ok: false, error: { kind: "invalid_code_format" } },
        `"${code}"`,
      );
    }
  });

  it("forgives spaces around a pasted code", async () => {
    let sentCode = "";
    const auth = {
      verifyEmail: async (_email: string, _password: string, code: string) => {
        sentCode = code;
        return ok({ id: "u1" });
      },
    } as unknown as AuthRepository;
    await makeVerifyEmail(auth)({
      email: "a@b.edu",
      password: "x",
      code: " 123456 ",
    });
    assert.equal(sentCode, "123456");
  });

  it("reports a bad code and a short new password together when resetting", async () => {
    const reset = makeResetPassword(noAuth());
    const result = await reset({
      email: "a@b.edu",
      code: "12",
      newPassword: "short",
    });
    assert.deepEqual(fields(result), ["code", "password"]);
  });
});

describe("rating", () => {
  it("never sends something that is not 1 to 5 whole stars", async () => {
    const rate = makeRateGig(untouchable<GigRepository>("gigs"));
    for (const stars of [0, 6, -1, 2.5, Number.NaN]) {
      assert.deepEqual(
        fields(await rate("g1", stars)),
        ["stars"],
        String(stars),
      );
    }
  });

  it("sends 1 and 5, the edges that are allowed", async () => {
    const sent: number[] = [];
    const repo = {
      rate: async (_id: string, stars: number) => {
        sent.push(stars);
        return ok(stars);
      },
    } as unknown as GigRepository;
    await makeRateGig(repo)("g1", 1);
    await makeRateGig(repo)("g1", 5);
    assert.deepEqual(sent, [1, 5]);
  });
});

describe("backing out of an accepted gig", () => {
  it("never sends a release without one of the known reasons", async () => {
    const release = makeReleaseGig(untouchable<GigRepository>("gigs"));
    for (const reason of ["", "bored", "solved_it"]) {
      assert.deepEqual(
        fields(await release("g1", reason as ReleaseReason)),
        ["reason"],
        reason,
      );
    }
  });

  it("refuses an unknown cancel reason, but allows cancelling an open gig without one", async () => {
    const sent: (CancelReason | undefined)[] = [];
    const repo = {
      cancel: async (_id: string, reason?: CancelReason) => {
        sent.push(reason);
        return ok(undefined);
      },
    } as unknown as GigRepository;
    const cancel = makeCancelGig(repo);
    assert.deepEqual(fields(await cancel("g1", "no_time" as CancelReason)), [
      "reason",
    ]);
    await cancel("g1");
    await cancel("g1", "solved_it");
    assert.deepEqual(sent, [undefined, "solved_it"]);
  });
});
