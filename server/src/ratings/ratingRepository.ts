import { db } from "../db";

export type RatingSummary = {
  count: number;
  average: number | null;
};

export const ratingRepository = {
  insertOnce(
    gigId: string,
    raterId: string,
    rateeId: string,
    stars: number,
    now: string,
  ): number {
    db.prepare(
      `INSERT INTO gig_ratings (gig_id, rater_id, ratee_id, stars, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT (gig_id, rater_id) DO NOTHING`,
    ).run(gigId, raterId, rateeId, stars, now, now);
    return this.findStars(gigId, raterId) ?? stars;
  },

  findStars(gigId: string, raterId: string): number | null {
    const row = db
      .prepare(
        "SELECT stars FROM gig_ratings WHERE gig_id = ? AND rater_id = ?",
      )
      .get(gigId, raterId) as { stars: number } | undefined;
    return row ? Number(row.stars) : null;
  },

  summaryFor(userId: string): RatingSummary {
    const row = db
      .prepare(
        "SELECT COUNT(*) AS count, AVG(stars) AS average FROM gig_ratings WHERE ratee_id = ?",
      )
      .get(userId) as { count: number; average: number | null };
    const count = Number(row.count);
    return { count, average: count > 0 ? Number(row.average) : null };
  },
};
