import type { FieldIssue } from "./FieldIssue";

export type GigError =
  | { kind: "invalid_input"; issues: FieldIssue[] }
  | { kind: "not_found" }
  | { kind: "own_gig" }
  | { kind: "not_owner" }
  | { kind: "not_worker" }
  | { kind: "already_accepted" }
  | { kind: "already_released" }
  | { kind: "not_in_progress" }
  | { kind: "not_completed" }
  | { kind: "already_rated" }
  | { kind: "too_many_requests" }
  | { kind: "unauthenticated" }
  | { kind: "offline" }
  | { kind: "unavailable" }
  | { kind: "cancelled" }
  | { kind: "unexpected" };
