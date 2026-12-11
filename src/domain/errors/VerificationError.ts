export type VerificationError =
  | { kind: "invalid_code_format" }
  | { kind: "code_invalid" }
  | { kind: "code_expired" }
  | { kind: "resend_too_soon" }
  | { kind: "already_verified" }
  | { kind: "invalid_credentials" }
  | { kind: "too_many_attempts" }
  | { kind: "unavailable" }
  | { kind: "unexpected" };
