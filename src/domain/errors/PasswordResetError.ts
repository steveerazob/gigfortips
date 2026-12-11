import type { FieldIssue } from "./FieldIssue";

export type PasswordResetError =
  | { kind: "invalid_input"; issues: FieldIssue[] }
  | { kind: "code_invalid" }
  | { kind: "code_expired" }
  | { kind: "too_many_attempts" }
  | { kind: "unavailable" }
  | { kind: "unexpected" };
