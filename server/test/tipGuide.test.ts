import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { gigService } from "../src/gigs/gigService";
import { tipGuide } from "../src/gigs/tipGuide";
import "./env";
import { createStudent, postGig, validGig } from "./helpers";

const entryFor = (category: string) =>
  tipGuide().find((entry) => entry.category === category);

describe("tip guide", () => {
  it("does not show a category with fewer than 3 gigs", () => {
    const owner = createStudent("Mikey");
    postGig(owner, { ...validGig, category: "language", priceCents: 1000 });
    postGig(owner, { ...validGig, category: "language", priceCents: 2000 });
    assert.equal(entryFor("language"), undefined);
  });

  it("uses the median and quartiles of real prices", () => {
    const owner = createStudent("Mikey");
    for (const priceCents of [1000, 1500, 1500, 2000]) {
      postGig(owner, { ...validGig, category: "design", priceCents });
    }
    assert.deepEqual(entryFor("design"), {
      category: "design",
      sampleSize: 4,
      lowCents: 1000,
      typicalCents: 1500,
      highCents: 1500,
    });
  });

  it("ignores cancelled gigs: nobody paid that price", () => {
    const owner = createStudent("Mikey");
    postGig(owner, { ...validGig, category: "photo", priceCents: 1000 });
    postGig(owner, { ...validGig, category: "photo", priceCents: 1000 });
    const cancelled = postGig(owner, {
      ...validGig,
      category: "photo",
      priceCents: 9000,
    });
    gigService.cancel(owner, cancelled);
    assert.equal(entryFor("photo"), undefined, "only 2 gigs count");
  });
});
