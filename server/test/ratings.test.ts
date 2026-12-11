import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { gigService } from "../src/gigs/gigService";
import { ratingService } from "../src/ratings/ratingService";
import "./env";
import {
  acceptedGig,
  acceptedMinutesAgo,
  completedGig,
  createStudent,
  postGig,
} from "./helpers";

describe("rating a gig", () => {
  it("lets both participants rate each other once the gig is done", () => {
    const owner = createStudent("Mikey");
    const worker = createStudent("Edward");
    const gigId = completedGig(owner, worker);
    assert.deepEqual(ratingService.rate(owner, gigId, { stars: 5 }), {
      ok: true,
      stars: 5,
    });
    assert.deepEqual(ratingService.rate(worker, gigId, { stars: 4 }), {
      ok: true,
      stars: 4,
    });
  });

  it("makes a rating final: a different score is refused, the first one stays", () => {
    const owner = createStudent("Mikey");
    const worker = createStudent("Edward");
    const gigId = completedGig(owner, worker);
    assert.deepEqual(ratingService.rate(owner, gigId, { stars: 5 }), {
      ok: true,
      stars: 5,
    });
    assert.deepEqual(ratingService.rate(owner, gigId, { stars: 1 }), {
      ok: false,
      code: "ALREADY_RATED",
    });
    const view = gigService.getById(owner, gigId);
    assert.ok(view.ok);
    assert.equal(view.gig.myRating, 5);
    assert.equal(ratingService.reputationFor(worker, 1).ratingCount, 1);
  });

  it("answers a retry with the same score as a success (idempotent PUT)", () => {
    const owner = createStudent("Mikey");
    const gigId = completedGig(owner, createStudent("Edward"));
    ratingService.rate(owner, gigId, { stars: 4 });
    assert.deepEqual(ratingService.rate(owner, gigId, { stars: 4 }), {
      ok: true,
      stars: 4,
    });
  });

  it("stops offering 'rate' once you rated", () => {
    const owner = createStudent("Mikey");
    const worker = createStudent("Edward");
    const gigId = completedGig(owner, worker);
    ratingService.rate(owner, gigId, { stars: 5 });
    const mine = gigService.getById(owner, gigId);
    const theirs = gigService.getById(worker, gigId);
    assert.ok(mine.ok && theirs.ok);
    assert.deepEqual(mine.gig.allowedActions, []);
    assert.deepEqual(theirs.gig.allowedActions, ["rate"]);
  });

  it("refuses a gig that is not done yet", () => {
    const owner = createStudent("Mikey");
    const worker = createStudent("Edward");
    const gigId = postGig(owner);
    gigService.accept(worker, gigId);
    assert.deepEqual(ratingService.rate(owner, gigId, { stars: 5 }), {
      ok: false,
      code: "NOT_COMPLETED",
    });
  });

  it("refuses students who were not part of the gig (same 404)", () => {
    const gigId = completedGig(createStudent("Mikey"), createStudent("Edward"));
    assert.deepEqual(
      ratingService.rate(createStudent("Ana"), gigId, { stars: 5 }),
      {
        ok: false,
        code: "NOT_FOUND",
      },
    );
  });

  it("accepts only whole stars from 1 to 5", () => {
    const owner = createStudent("Mikey");
    const gigId = completedGig(owner, createStudent("Edward"));
    for (const stars of [0, 6, 4.5, "5", null]) {
      assert.deepEqual(
        ratingService.rate(owner, gigId, { stars }),
        { ok: false, code: "INVALID_INPUT" },
        `stars ${String(stars)} should be rejected`,
      );
    }
  });
});

describe("reputation", () => {
  it("hides the average until there are 3 ratings", () => {
    const worker = createStudent("Edward");
    for (let i = 0; i < 2; i++) {
      const owner = createStudent(`Owner ${i}`);
      ratingService.rate(owner, completedGig(owner, worker), { stars: 5 });
    }
    assert.equal(ratingService.reputationFor(worker, 2).averageRating, null);

    const third = createStudent("Owner 3");
    ratingService.rate(third, completedGig(third, worker), { stars: 4 });
    // (5 + 5 + 4) / 3 = 4.67 → 4.7, a un decimal
    assert.equal(ratingService.reputationFor(worker, 3).averageRating, 4.7);
  });

  it("earns Top Helper only with 5+ gigs done and a 4.5+ average", () => {
    const worker = createStudent("Edward");
    for (let i = 0; i < 5; i++) {
      const owner = createStudent(`Owner ${i}`);
      ratingService.rate(owner, completedGig(owner, worker), { stars: 5 });
    }
    assert.equal(ratingService.reputationFor(worker, 4).topHelper, false);
    assert.equal(ratingService.reputationFor(worker, 5).topHelper, true);
  });
});

describe("rating after a cancelled gig", () => {
  it("lets the worker rate the owner who cancelled after the grace window", () => {
    const owner = createStudent("Mikey");
    const worker = createStudent("Edward");
    const gigId = acceptedGig(owner, worker);
    acceptedMinutesAgo(gigId, 30);
    gigService.cancel(owner, gigId, { reason: "not_needed" });

    assert.deepEqual(ratingService.rate(owner, gigId, { stars: 1 }), {
      ok: false,
      code: "NOT_COMPLETED",
    });
    assert.deepEqual(ratingService.rate(worker, gigId, { stars: 2 }), {
      ok: true,
      stars: 2,
    });
    const seen = gigService.getById(worker, gigId);
    assert.ok(seen.ok);
    assert.equal(seen.gig.myRating, 2);
    assert.deepEqual(seen.gig.allowedActions, []);
  });

  it("gives no rating when the owner cancels within the grace window", () => {
    const owner = createStudent("Mikey");
    const worker = createStudent("Edward");
    const gigId = acceptedGig(owner, worker);
    gigService.cancel(owner, gigId, { reason: "solved_it" });
    assert.deepEqual(ratingService.rate(worker, gigId, { stars: 1 }), {
      ok: false,
      code: "NOT_COMPLETED",
    });
  });
});
