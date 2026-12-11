import type { FieldIssue } from "./FieldIssue";

export type ProfileError =
  | { kind: "invalid_input"; issues: FieldIssue[] }
  | { kind: "not_found" }
  | { kind: "offline" }
  | { kind: "unavailable" }
  | { kind: "too_many_requests" }
  | { kind: "unauthenticated" }
  | { kind: "cancelled" }
  | { kind: "unexpected" };
