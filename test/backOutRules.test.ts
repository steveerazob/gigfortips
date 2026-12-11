/// <reference types="node" />
import {
    GRACE_PERIOD_MS,
    isCancelReason,
    isPastGracePeriod,
    isReleaseReason,
} from "@/domain/rules/backOutRules";
import assert from "node:assert/strict";
import { describe, it } from "node:test";

const ACCEPTED_AT = "2026-12-08T10:00:00.000Z";
const ACCEPTED_MS = Date.parse(ACCEPTED_AT);
const SECOND = 1000;

describe("the 10-minute grace window (boundary values)", () => {
  const CASES: [string, number, boolean][] = [
    ["right after accepting", 0, false],
    ["1 second before it ends", GRACE_PERIOD_MS - SECOND, false],
    ["exactly when it ends", GRACE_PERIOD_MS, false],
    ["1 second after it ends", GRACE_PERIOD_MS + SECOND, true],
  ];

  for (const [moment, elapsed, expected] of CASES) {
    it(`${moment} → ${expected ? "past" : "inside"} the window`, () => {
      assert.equal(
        isPastGracePeriod(ACCEPTED_AT, ACCEPTED_MS + elapsed),
        expected,
      );
    });
  }

  it("never warns when there is no valid acceptance time", () => {
    const later = ACCEPTED_MS + GRACE_PERIOD_MS * 10;
    assert.equal(isPastGracePeriod(null, later), false);
    assert.equal(isPastGracePeriod("not a date", later), false);
  });
});

describe("reasons the server understands", () => {
  it("accepts only the three reasons for each side", () => {
    for (const reason of ["no_time", "by_mistake", "something_came_up"]) {
      assert.equal(isReleaseReason(reason), true, reason);
    }
    for (const reason of ["not_needed", "solved_it", "something_came_up"]) {
      assert.equal(isCancelReason(reason), true, reason);
    }
  });

  it("does not mix them up, and refuses anything else", () => {
    assert.equal(isReleaseReason("solved_it"), false);
    assert.equal(isCancelReason("by_mistake"), false);
    for (const value of ["", "NO_TIME", null, undefined, 3]) {
      assert.equal(isReleaseReason(value), false, String(value));
      assert.equal(isCancelReason(value), false, String(value));
    }
  });
});
