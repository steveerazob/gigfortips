/// <reference types="node" />
import { buildGigLink, parseGigLink } from "@/domain/entities/GigLink";
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { randomText, seededRandom } from "./fakes";

describe("scanning a QR code", () => {
  it("opens a real GigForTips link", () => {
    assert.equal(parseGigLink("gigfortips://gig/abc-123_XYZ"), "abc-123_XYZ");
    assert.equal(parseGigLink("  gigfortips://gig/abc  "), "abc");
  });

  it("goes back and forth: the link it shares is the link it opens", () => {
    assert.equal(parseGigLink(buildGigLink("Gig_42-a")), "Gig_42-a");
  });

  it("refuses anything that is not a GigForTips link", () => {
    const refused = [
      "",
      "https://gigfortips.example/login",
      "GIGFORTIPS://gig/abc",
      "gigfortips://user/abc",
      "gigfortips://gig/",
      "gigfortips://gig/../me/summary",
      "gigfortips://gig/abc/def",
      "gigfortips://gig/abc%2F..",
      "gigfortips://gig/abc?x=1",
      "gigfortips://gig/abc def",
      "gigfortips://gig/ñandú",
    ];
    for (const text of refused) {
      assert.equal(parseGigLink(text), null, `"${text}"`);
    }
  });

  it("accepts ids from 1 to 64 characters", () => {
    assert.equal(parseGigLink(buildGigLink("a")), "a");
    assert.equal(parseGigLink(buildGigLink("a".repeat(64))), "a".repeat(64));
    assert.equal(parseGigLink(buildGigLink("a".repeat(65))), null);
  });

  it("does not even read a huge text (more than 128 characters)", () => {
    const huge = `gigfortips://gig/abc${" ".repeat(200)}`;
    assert.equal(parseGigLink(huge), null);
  });

  it("never lets a dangerous character through (5,000 seeded QR texts)", () => {
    const random = seededRandom(7);
    const alphabet = "ab9_-./%?#:@ \\";
    for (let i = 0; i < 5000; i += 1) {
      const text = `gigfortips://gig/${randomText(random, alphabet, 12)}`;
      const id = parseGigLink(text);
      if (id === null) continue;
      assert.match(id, /^[A-Za-z0-9_-]+$/, `"${text}" → "${id}"`);
    }
  });
});
