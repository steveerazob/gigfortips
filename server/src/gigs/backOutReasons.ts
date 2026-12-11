export const RELEASE_REASONS = [
  "no_time",
  "by_mistake",
  "something_came_up",
] as const;

export const CANCEL_REASONS = [
  "not_needed",
  "solved_it",
  "something_came_up",
] as const;

export type ReleaseReason = (typeof RELEASE_REASONS)[number];
export type CancelReason = (typeof CANCEL_REASONS)[number];

export function isReleaseReason(value: unknown): value is ReleaseReason {
  return RELEASE_REASONS.includes(value as ReleaseReason);
}

export function isCancelReason(value: unknown): value is CancelReason {
  return CANCEL_REASONS.includes(value as CancelReason);
}

export function sqlList(values: readonly string[]): string {
  return values.map((value) => `'${value}'`).join(", ");
}
