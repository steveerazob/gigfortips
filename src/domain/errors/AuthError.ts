import type { FieldIssue } from "./FieldIssue";

export type { FieldIssue };

export type AuthError =
  | { kind: "invalid_input"; issues: FieldIssue[] }
  | { kind: "email_taken" }
  | { kind: "invalid_credentials" }
  | { kind: "too_many_attempts" }
  | { kind: "unavailable" }
  | { kind: "unexpected" };
