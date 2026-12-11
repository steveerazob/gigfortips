import type { User } from "./User";

export const VERIFICATION_CODE_LENGTH = 6;

export type VerificationPending = {
  email: string;
  expiresInSeconds: number;
  resendAfterSeconds: number;
};

export type LoginOutcome =
  | { status: "signedIn"; user: User }
  | { status: "verificationRequired"; email: string };

export function isVerificationCode(value: string): boolean {
  return new RegExp(`^\\d{${VERIFICATION_CODE_LENGTH}}$`).test(value);
}
