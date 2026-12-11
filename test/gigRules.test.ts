/// <reference types="node" />
import {
    parsePriceToCents,
    validateGigDraft,
    type GigDraft,
} from "@/domain/rules/gigRules";
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { randomText, seededRandom, validDraft } from "./fakes";

const draft = (change: Partial<GigDraft>): GigDraft => ({
  ...validDraft,
  ...change,
});
const fieldsWithProblems = (change: Partial<GigDraft>) => {
  const result = validateGigDraft(draft(change));
  return result.ok ? [] : result.error.map((issue) => issue.field);
};

describe("reading a price the way people type it", () => {
  it("accepts each valid way of writing a price", () => {
    const valid: [string, number][] = [
      ["15", 1500],
      ["$15", 1500],
      ["$ 15", 1500],
      ["15.5", 1550],
      ["15.50", 1550],
      ["0.99", 99],
      ["1,000", 100000],
      ["  15  ", 1500],
    ];
    for (const [text, cents] of valid) {
      assert.equal(parsePriceToCents(text), cents, `"${text}"`);
    }
  });

  it("rejects each invalid way", () => {
    const invalid = [
      "",
      "abc",
      "-3",
      "15.555",
      "15.",
      ".5",
      "1e3",
      "15 dollars",
    ];
    for (const text of invalid) {
      assert.equal(parsePriceToCents(text), null, `"${text}"`);
    }
  });

  it("never loses a cent to floating point", () => {
    for (let cents = 0; cents <= 10000; cents += 1) {
      const text = `${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, "0")}`;
      assert.equal(parsePriceToCents(text), cents, text);
    }
  });

  it("always answers a whole number of cents or null (5,000 seeded inputs)", () => {
    const random = seededRandom(42);
    for (let i = 0; i < 5000; i += 1) {
      const text = randomText(random, "0123456789.,$ -e", 10);
      const cents = parsePriceToCents(text);
      if (cents === null) continue;
      assert.ok(
        Number.isSafeInteger(cents) && cents >= 0,
        `"${text}" → ${cents}`,
      );
    }
  });
});

describe("the limits of a gig", () => {
  it("title: 5 to 80 characters", () => {
    assert.deepEqual(fieldsWithProblems({ title: "a".repeat(4) }), ["title"]);
    assert.deepEqual(fieldsWithProblems({ title: "a".repeat(5) }), []);
    assert.deepEqual(fieldsWithProblems({ title: "a".repeat(80) }), []);
    assert.deepEqual(fieldsWithProblems({ title: "a".repeat(81) }), ["title"]);
  });

  it("counts the title without the spaces around it", () => {
    assert.deepEqual(fieldsWithProblems({ title: "   abcd   " }), ["title"]);
    const result = validateGigDraft(draft({ title: "  Fix my bike  " }));
    assert.ok(result.ok);
    assert.equal(result.value.title, "Fix my bike");
  });

  it("description: optional, up to 500 characters", () => {
    assert.deepEqual(fieldsWithProblems({ description: "" }), []);
    assert.deepEqual(fieldsWithProblems({ description: "a".repeat(500) }), []);
    assert.deepEqual(fieldsWithProblems({ description: "a".repeat(501) }), [
      "description",
    ]);
  });

  it("price: $1.00 to $100.00", () => {
    assert.deepEqual(fieldsWithProblems({ price: "0.99" }), ["priceCents"]);
    assert.deepEqual(fieldsWithProblems({ price: "1" }), []);
    assert.deepEqual(fieldsWithProblems({ price: "100" }), []);
    assert.deepEqual(fieldsWithProblems({ price: "100.01" }), ["priceCents"]);
  });
});

describe("the whole form", () => {
  it("reports every problem at once, not one at a time", () => {
    const result = validateGigDraft({
      title: "",
      description: "a".repeat(501),
      category: "",
      price: "abc",
    });
    assert.ok(!result.ok);
    assert.deepEqual(
      result.error.map((issue) => issue.field),
      ["title", "description", "category", "priceCents"],
    );
  });

  it("hands over clean data with the price in cents", () => {
    const result = validateGigDraft(draft({ price: "$15.50" }));
    assert.ok(result.ok);
    assert.deepEqual(result.value, {
      title: validDraft.title,
      description: validDraft.description,
      category: validDraft.category,
      priceCents: 1550,
    });
  });
});
