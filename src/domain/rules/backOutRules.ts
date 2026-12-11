import type { CancelReason, ReleaseReason } from "@/domain/entities/Gig";

export const GRACE_PERIOD_MS = 10 * 60 * 1000;

export const RELEASE_REASONS: readonly ReleaseReason[] = [
  "no_time",
  "by_mistake",
  "something_came_up",
];

export const CANCEL_REASONS: readonly CancelReason[] = [
  "not_needed",
  "solved_it",
  "something_came_up",
];

export function isReleaseReason(value: unknown): value is ReleaseReason {
  return RELEASE_REASONS.includes(value as ReleaseReason);
}

export function isCancelReason(value: unknown): value is CancelReason {
  return CANCEL_REASONS.includes(value as CancelReason);
}

export function isPastGracePeriod(
  acceptedAt: string | null,
  now: number,
): boolean {
  if (!acceptedAt) return false;
  return now - Date.parse(acceptedAt) > GRACE_PERIOD_MS;
}
