import "./env";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { describe, it } from "node:test";
import { gigService } from "../src/gigs/gigService";
import { acceptedGig, createStudent, postGig, validGig } from "./helpers";

// Las reglas de los gigs que la app no puede romper (B2, B3, C3 del proyecto).

describe("posting with an Idempotency-Key", () => {
  it("replays the same gig when the same request is sent twice", () => {
    const owner = createStudent("Mikey");
    const key = randomUUID();
    const first = gigService.create(owner, key, validGig);
    const second = gigService.create(owner, key, validGig);
    assert.ok(first.ok && second.ok);
    assert.equal(second.gig.id, first.gig.id);
    assert.equal(second.replayed, true);
  });

  it("rejects the same key with different data", () => {
    const owner = createStudent("Mikey");
    const key = randomUUID();
    gigService.create(owner, key, validGig);
    const reused = gigService.create(owner, key, { ...validGig, priceCents: 2000 });
    assert.deepEqual(reused, { ok: false, code: "IDEMPOTENCY_KEY_REUSED" });
  });

  it("rejects a missing or malformed key", () => {
    const owner = createStudent("Mikey");
    assert.equal(gigService.create(owner, undefined, validGig).ok, false);
    assert.equal(gigService.create(owner, "not-a-uuid", validGig).ok, false);
  });

  it("rejects prices outside $1–$100", () => {
    const owner = createStudent("Mikey");
    for (const priceCents of [0, 50, 10001, 12.5]) {
      const result = gigService.create(owner, randomUUID(), { ...validGig, priceCents });
      assert.equal(result.ok, false, `price ${priceCents} should be rejected`);
    }
  });
});

describe("accepting (compare-and-set)", () => {
  it("lets only the first of two students win the same gig", () => {
    const owner = createStudent("Mikey");
    const gigId = postGig(owner);
    const first = gigService.accept(createStudent("Edward"), gigId);
    const second = gigService.accept(createStudent("Ana"), gigId);
    assert.equal(first.ok, true);
    // El segundo ya no lo ve (no es participante de un gig aceptado): el mismo 404.
    assert.deepEqual(second, { ok: false, code: "NOT_FOUND" });
  });

  it("does not let the owner accept their own gig", () => {
    const owner = createStudent("Mikey");
    const gigId = postGig(owner);
    assert.deepEqual(gigService.accept(owner, gigId), { ok: false, code: "OWN_GIG" });
  });

  it("records when it was accepted", () => {
    const owner = createStudent("Mikey");
    const gigId = postGig(owner);
    const result = gigService.accept(createStudent("Edward"), gigId);
    assert.ok(result.ok);
    assert.equal(result.gig.status, "accepted");
    assert.ok(result.gig.acceptedAt, "acceptedAt should be set");
    assert.equal(result.gig.completedAt, null);
  });
});

describe("visibility before ownership", () => {
  it("hides an accepted gig from students who are not part of it", () => {
    const owner = createStudent("Mikey");
    const worker = createStudent("Edward");
    const gigId = postGig(owner);
    gigService.accept(worker, gigId);
    assert.equal(gigService.getById(owner, gigId).ok, true);
    assert.equal(gigService.getById(worker, gigId).ok, true);
    assert.deepEqual(gigService.getById(createStudent("Ana"), gigId), {
      ok: false,
      code: "NOT_FOUND",
    });
  });

  it("gives the same answer for a gig that does not exist", () => {
    const viewer = createStudent("Ana");
    assert.deepEqual(gigService.getById(viewer, randomUUID()), {
      ok: false,
      code: "NOT_FOUND",
    });
  });

  it("shares contact details only between the two participants", () => {
    const owner = createStudent("Mikey");
    const worker = createStudent("Edward");
    const gigId = postGig(owner);
    const open = gigService.getById(worker, gigId);
    assert.ok(open.ok);
    assert.equal(open.gig.contact, null, "no contact before there is a deal");
    gigService.accept(worker, gigId);
    const forOwner = gigService.getById(owner, gigId);
    assert.ok(forOwner.ok);
    assert.equal(forOwner.gig.contact?.role, "worker");
  });
});

describe("completing", () => {
  it("only the owner can mark it as done, and only once accepted", () => {
    const owner = createStudent("Mikey");
    const worker = createStudent("Edward");
    const gigId = postGig(owner);
    assert.deepEqual(gigService.complete(owner, gigId), {
      ok: false,
      code: "NOT_IN_PROGRESS",
    });
    gigService.accept(worker, gigId);
    assert.deepEqual(gigService.complete(worker, gigId), {
      ok: false,
      code: "NOT_OWNER",
    });
    const done = gigService.complete(owner, gigId);
    assert.ok(done.ok);
    assert.equal(done.gig.status, "completed");
    assert.ok(done.gig.completedAt, "completedAt should be set");
  });
});

describe("allowed actions (the server decides, the app draws)", () => {
  it("matches each viewer and each status", () => {
    const owner = createStudent("Mikey");
    const worker = createStudent("Edward");
    const gigId = postGig(owner);
    const actions = (viewer: string) => {
      const result = gigService.getById(viewer, gigId);
      return result.ok ? result.gig.allowedActions : null;
    };
    assert.deepEqual(actions(owner), ["cancel"]);
    assert.deepEqual(actions(worker), ["accept"]);
    gigService.accept(worker, gigId);
    assert.deepEqual(actions(owner), ["complete", "cancel"]);
    assert.deepEqual(actions(worker), ["release"]);
    gigService.complete(owner, gigId);
    assert.deepEqual(actions(owner), ["rate"]);
    assert.deepEqual(actions(worker), ["rate"]);
  });
});

describe("releasing an accepted gig", () => {
  it("puts the gig back in the feed and tells the owner why", () => {
    const owner = createStudent("Mikey");
    const worker = createStudent("Edward");
    const gigId = acceptedGig(owner, worker);

    const released = gigService.release(worker, gigId, { reason: "no_time" });
    assert.ok(released.ok);
    assert.equal(released.gig.status, "open");
    assert.equal(released.gig.worker, null);
    assert.deepEqual(released.gig.allowedActions, []);

    const seen = gigService.getById(owner, gigId);
    assert.ok(seen.ok);
    assert.equal(seen.gig.lastRelease?.displayName, "Edward");
    assert.equal(seen.gig.lastRelease?.reason, "no_time");
    assert.deepEqual(seen.gig.allowedActions, ["cancel"]);
  });

  it("does not let the same student accept it again, but anyone else can", () => {
    const owner = createStudent("Mikey");
    const worker = createStudent("Edward");
    const other = createStudent("Ana");
    const gigId = acceptedGig(owner, worker);
    gigService.release(worker, gigId, { reason: "by_mistake" });

    assert.deepEqual(gigService.accept(worker, gigId), {
      ok: false,
      code: "ALREADY_RELEASED",
    });
    const feed = gigService.listFeed(worker, {});
    assert.ok(feed.ok);
    assert.ok(feed.gigs.every((gig) => gig.id !== gigId));
    assert.ok(gigService.accept(other, gigId).ok);
  });

  it("is safe to retry: a second release returns the same result", () => {
    const owner = createStudent("Mikey");
    const worker = createStudent("Edward");
    const gigId = acceptedGig(owner, worker);
    assert.ok(gigService.release(worker, gigId, { reason: "no_time" }).ok);
    const again = gigService.release(worker, gigId, { reason: "no_time" });
    assert.ok(again.ok);
    assert.equal(again.gig.status, "open");
  });

  it("needs a valid reason, and only the student doing it can release it", () => {
    const owner = createStudent("Mikey");
    const worker = createStudent("Edward");
    const gigId = acceptedGig(owner, worker);
    assert.deepEqual(gigService.release(worker, gigId, {}), {
      ok: false,
      code: "INVALID_INPUT",
      issues: [
        { field: "reason", message: "Choose why you're releasing this gig." },
      ],
    });
    assert.equal(
      gigService.release(worker, gigId, { reason: "bored" }).ok,
      false,
    );
    assert.deepEqual(gigService.release(owner, gigId, { reason: "no_time" }), {
      ok: false,
      code: "NOT_WORKER",
    });
  });

  it("loses cleanly against the owner marking it as done", () => {
    const owner = createStudent("Mikey");
    const worker = createStudent("Edward");
    const gigId = acceptedGig(owner, worker);
    assert.ok(gigService.complete(owner, gigId).ok);
    assert.deepEqual(gigService.release(worker, gigId, { reason: "no_time" }), {
      ok: false,
      code: "NOT_IN_PROGRESS",
    });
  });
});

describe("cancelling an accepted gig", () => {
  it("needs a reason once a student accepted it", () => {
    const owner = createStudent("Mikey");
    const worker = createStudent("Edward");
    const gigId = acceptedGig(owner, worker);
    assert.deepEqual(gigService.cancel(owner, gigId), {
      ok: false,
      code: "ALREADY_ACCEPTED",
    });

    const cancelled = gigService.cancel(owner, gigId, { reason: "solved_it" });
    assert.ok(cancelled.ok);
    assert.equal(cancelled.gig.status, "cancelled");
    assert.equal(cancelled.gig.cancelReason, "solved_it");
  });

  it("keeps the worker on the gig so they see who cancelled and why", () => {
    const owner = createStudent("Mikey");
    const worker = createStudent("Edward");
    const gigId = acceptedGig(owner, worker);
    gigService.cancel(owner, gigId, { reason: "not_needed" });

    const seen = gigService.getById(worker, gigId);
    assert.ok(seen.ok);
    assert.equal(seen.gig.status, "cancelled");
    assert.equal(seen.gig.cancelReason, "not_needed");
    assert.equal(seen.gig.contact, null);
  });

  it("rejects an unknown reason and a cancel after the gig is done", () => {
    const owner = createStudent("Mikey");
    const worker = createStudent("Edward");
    const gigId = acceptedGig(owner, worker);
    assert.equal(
      gigService.cancel(owner, gigId, { reason: "whatever" }).ok,
      false,
    );
    gigService.complete(owner, gigId);
    assert.deepEqual(
      gigService.cancel(owner, gigId, { reason: "not_needed" }),
      { ok: false, code: "NOT_IN_PROGRESS" },
    );
  });
});
