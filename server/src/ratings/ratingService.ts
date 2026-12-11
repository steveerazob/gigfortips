import { gigRepository } from "../gigs/gigRepository";
import { canRate, canView, rateeFor } from "../gigs/gigRules";
import { ratingRepository, type RatingSummary } from "./ratingRepository";

const MIN_RATINGS = 3;
const TOP_HELPER = { gigsDone: 5, minAverage: 4.5 } as const;

export type RateResult =
  | { ok: true; stars: number }
  | {
      ok: false;
      code: "NOT_FOUND" | "NOT_COMPLETED" | "INVALID_INPUT" | "ALREADY_RATED";
    };

export type Reputation = {
  ratingCount: number;
  averageRating: number | null;
  topHelper: boolean;
};

function readStars(body: unknown): number | null {
  if (typeof body !== "object" || body === null) return null;
  const stars = (body as Record<string, unknown>).stars;
  return Number.isInteger(stars) &&
    (stars as number) >= 1 &&
    (stars as number) <= 5
    ? (stars as number)
    : null;
}

export const ratingService = {
  rate(viewerId: string, gigId: string, body: unknown): RateResult {
    const gig = gigRepository.findById(gigId);
    if (!gig || !canView(viewerId, gig))
      return { ok: false, code: "NOT_FOUND" };
    const ratee = rateeFor(viewerId, gig);
    if (!ratee) return { ok: false, code: "NOT_FOUND" };
    if (!canRate(viewerId, gig)) return { ok: false, code: "NOT_COMPLETED" };

    const stars = readStars(body);
    if (stars === null) return { ok: false, code: "INVALID_INPUT" };

    const saved = ratingRepository.insertOnce(
      gig.id,
      viewerId,
      ratee,
      stars,
      new Date().toISOString(),
    );

    if (saved !== stars) return { ok: false, code: "ALREADY_RATED" };
    return { ok: true, stars };
  },

  myStars(gigId: string, viewerId: string): number | null {
    return ratingRepository.findStars(gigId, viewerId);
  },

  reputationFor(userId: string, gigsDone: number): Reputation {
    const summary: RatingSummary = ratingRepository.summaryFor(userId);
    const visible = summary.count >= MIN_RATINGS && summary.average !== null;
    const averageRating = visible
      ? Math.round((summary.average as number) * 10) / 10
      : null;
    return {
      ratingCount: summary.count,
      averageRating,
      topHelper:
        averageRating !== null &&
        gigsDone >= TOP_HELPER.gigsDone &&
        averageRating >= TOP_HELPER.minAverage,
    };
  },
};
