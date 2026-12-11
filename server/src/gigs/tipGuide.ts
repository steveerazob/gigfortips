import { db } from "../db";
import { GIG_CATEGORIES, type GigCategory } from "./categories";

const WINDOW_DAYS = 90;
const MIN_SAMPLE = 3;

export type TipGuideEntry = {
  category: GigCategory;
  sampleSize: number;
  lowCents: number;
  typicalCents: number;
  highCents: number;
};

function percentile(sorted: number[], p: number): number {
  const rank = Math.max(1, Math.ceil(p * sorted.length));
  return sorted[rank - 1];
}

function toWholeDollars(cents: number): number {
  return Math.round(cents / 100) * 100;
}

export function tipGuide(now: Date = new Date()): TipGuideEntry[] {
  const since = new Date(
    now.getTime() - WINDOW_DAYS * 24 * 60 * 60 * 1000,
  ).toISOString();

  const rows = db
    .prepare(
      `SELECT category, price_cents FROM gigs
       WHERE status <> 'cancelled' AND created_at >= ?`,
    )
    .all(since) as { category: string; price_cents: number }[];

  const byCategory = new Map<string, number[]>();
  for (const row of rows) {
    const prices = byCategory.get(row.category) ?? [];
    prices.push(Number(row.price_cents));
    byCategory.set(row.category, prices);
  }

  const guide: TipGuideEntry[] = [];
  for (const { id } of GIG_CATEGORIES) {
    const prices = byCategory.get(id);
    if (!prices || prices.length < MIN_SAMPLE) continue;
    prices.sort((a, b) => a - b);
    guide.push({
      category: id,
      sampleSize: prices.length,
      lowCents: toWholeDollars(percentile(prices, 0.25)),
      typicalCents: toWholeDollars(percentile(prices, 0.5)),
      highCents: toWholeDollars(percentile(prices, 0.75)),
    });
  }
  return guide;
}
