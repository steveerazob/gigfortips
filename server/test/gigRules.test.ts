import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { Gig, GigStatus } from "../src/gigs/gigRepository";
import {
  allowedActions,
  GRACE_PERIOD_MS,
  type GigAction,
} from "../src/gigs/gigRules";
import "./env";

function gigIn(status: GigStatus): Gig {
  const hasWorker = status !== "open";
  return {
    id: "g1",
    ownerId: "owner",
    ownerName: "Mikey",
    ownerEmail: "mikey@student.keiseruniversity.edu",
    workerId: hasWorker ? "worker" : null,
    workerName: hasWorker ? "Edward" : null,
    workerEmail: hasWorker ? "edward@student.keiseruniversity.edu" : null,
    ownerAvatar: null,
    workerAvatar: null,
    title: "Help me move a couch",
    description: "",
    category: "errands",
    priceCents: 1500,
    status,
    version: 1,
    createdAt: "2026-12-08T10:00:00.000Z",
    updatedAt: "2026-12-08T10:00:00.000Z",
    acceptedAt: null,
    completedAt: null,
    cancelledAt: null,
    cancelReason: null,
  };
}

type Viewer = "owner" | "worker" | "stranger";
type Row = [GigStatus, Viewer, boolean, GigAction[]];

const TABLE: Row[] = [
  ["open", "owner", false, ["cancel"]],
  ["open", "owner", true, ["cancel"]],
  ["open", "worker", false, ["accept"]],
  ["open", "worker", true, ["accept"]],
  ["open", "stranger", false, ["accept"]],
  ["open", "stranger", true, ["accept"]],
  ["accepted", "owner", false, ["complete", "cancel"]],
  ["accepted", "owner", true, ["complete", "cancel"]],
  ["accepted", "worker", false, ["release"]],
  ["accepted", "worker", true, ["release"]],
  ["accepted", "stranger", false, []],
  ["accepted", "stranger", true, []],
  ["completed", "owner", false, ["rate"]],
  ["completed", "owner", true, []],
  ["completed", "worker", false, ["rate"]],
  ["completed", "worker", true, []],
  ["completed", "stranger", false, []],
  ["completed", "stranger", true, []],
  ["cancelled", "owner", false, []],
  ["cancelled", "owner", true, []],
  ["cancelled", "worker", false, []],
  ["cancelled", "worker", true, []],
  ["cancelled", "stranger", false, []],
  ["cancelled", "stranger", true, []],
];

describe("allowed actions: the full decision table", () => {
  it("covers every combination exactly once (4 states × 3 viewers × 2)", () => {
    const keys = new Set(TABLE.map(([s, v, r]) => `${s}/${v}/${r}`));
    assert.equal(keys.size, 24);
    assert.equal(TABLE.length, 24);
  });

  for (const [status, viewer, hasRated, expected] of TABLE) {
    it(`${status}, ${viewer}${hasRated ? ", already rated" : ""} → [${expected.join(", ")}]`, () => {
      assert.deepEqual(
        allowedActions(viewer, gigIn(status), {
          hasRated,
          hasReleased: false,
        }),
        expected,
      );
    });
  }
});

const ACCEPTED_AT = "2026-12-08T10:00:00.000Z";

function cancelledAfter(ms: number): Gig {
  return {
    ...gigIn("cancelled"),
    acceptedAt: ACCEPTED_AT,
    cancelledAt: new Date(Date.parse(ACCEPTED_AT) + ms).toISOString(),
    cancelReason: "not_needed",
  };
}

const SECOND = 1000;

describe("backing out: the grace window and its boundaries", () => {
  it("a student who released the gig can't accept it again", () => {
    assert.deepEqual(
      allowedActions("worker", gigIn("open"), {
        hasRated: false,
        hasReleased: true,
      }),
      [],
    );
  });

  const BOUNDARIES: [string, number, GigAction[]][] = [
    ["1 second before the window ends", GRACE_PERIOD_MS - SECOND, []],
    ["exactly when the window ends", GRACE_PERIOD_MS, []],
    ["1 second after the window ends", GRACE_PERIOD_MS + SECOND, ["rate"]],
  ];

  for (const [moment, ms, expected] of BOUNDARIES) {
    it(`owner cancels ${moment} → worker gets [${expected.join(", ")}]`, () => {
      assert.deepEqual(allowedActions("worker", cancelledAfter(ms)), expected);
    });
  }

  it("after a late cancel, only the worker can rate, and only once", () => {
    const late = cancelledAfter(GRACE_PERIOD_MS + SECOND);
    assert.deepEqual(allowedActions("owner", late), []);
    assert.deepEqual(allowedActions("stranger", late), []);
    assert.deepEqual(
      allowedActions("worker", late, { hasRated: true, hasReleased: false }),
      [],
    );
  });

  it("a gig cancelled before anyone accepted it gives nobody a rating", () => {
    const neverAccepted: Gig = {
      ...gigIn("cancelled"),
      workerId: null,
      workerName: null,
      workerEmail: null,
      cancelledAt: ACCEPTED_AT,
    };
    assert.deepEqual(allowedActions("owner", neverAccepted), []);
  });
});
