import type { NewGigInput } from "@/domain/entities/Gig";
import type { FieldIssue } from "@/domain/errors/FieldIssue";
import { err, ok, type Result } from "@/domain/result";

export const GIG_LIMITS = {
  titleMin: 5,
  titleMax: 80,
  descriptionMax: 500,
  priceMinCents: 100, // $1
  priceMaxCents: 10000, // $100
} as const;

export type GigDraft = {
  title: string;
  description: string;
  category: string;
  price: string;
};

export function parsePriceToCents(text: string): number | null {
  const cleaned = text
    .trim()
    .replace(/^\$\s*/, "")
    .replace(/,/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const [whole, fraction = ""] = cleaned.split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
}

function titleProblem(title: string): string | null {
  if (!title) return "Title is required.";
  if (title.length < GIG_LIMITS.titleMin) {
    return `Title must be at least ${GIG_LIMITS.titleMin} characters.`;
  }
  if (title.length > GIG_LIMITS.titleMax) {
    return `Title must be at most ${GIG_LIMITS.titleMax} characters.`;
  }
  return null;
}

function descriptionProblem(description: string): string | null {
  return description.length > GIG_LIMITS.descriptionMax
    ? `Description must be at most ${GIG_LIMITS.descriptionMax} characters.`
    : null;
}

function categoryProblem(category: string): string | null {
  return category ? null : "Choose a category.";
}

function priceProblem(text: string, priceCents: number | null): string | null {
  if (!text.trim()) return "Price is required.";
  if (priceCents === null) return "Enter a price like 15 or 15.50.";
  if (
    priceCents < GIG_LIMITS.priceMinCents ||
    priceCents > GIG_LIMITS.priceMaxCents
  ) {
    return "Price must be between $1 and $100.";
  }
  return null;
}

export function validateGigDraft(
  draft: GigDraft,
): Result<NewGigInput, FieldIssue[]> {
  const title = draft.title.trim();
  const description = draft.description.trim();
  const priceCents = parsePriceToCents(draft.price);

  const checks: [FieldIssue["field"], string | null][] = [
    ["title", titleProblem(title)],
    ["description", descriptionProblem(description)],
    ["category", categoryProblem(draft.category)],
    ["priceCents", priceProblem(draft.price, priceCents)],
  ];
  const issues: FieldIssue[] = checks.flatMap(([field, message]) =>
    message ? [{ field, message }] : [],
  );

  if (issues.length > 0 || priceCents === null) return err(issues);
  return ok({ title, description, category: draft.category, priceCents });
}
