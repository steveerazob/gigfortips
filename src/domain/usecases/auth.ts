import {
    isVerificationCode,
    type LoginOutcome,
    type VerificationPending,
} from "@/domain/entities/EmailVerification";
import type { User } from "@/domain/entities/User";
import type { AuthError } from "@/domain/errors/AuthError";
import type { FieldIssue } from "@/domain/errors/FieldIssue";
import type { PasswordResetError } from "@/domain/errors/PasswordResetError";
import type { VerificationError } from "@/domain/errors/VerificationError";
import type { AuthRepository } from "@/domain/repositories/AuthRepository";
import { err, type Result } from "@/domain/result";
import {
    normalizeEmail,
    validateLogin,
    validateRegistration,
} from "@/domain/rules/authRules";

export function makeLogin(auth: AuthRepository) {
  return async (input: {
    email: string;
    password: string;
  }): Promise<Result<LoginOutcome, AuthError>> => {
    const email = normalizeEmail(input.email);
    const issues = validateLogin(email, input.password);
    if (issues.length > 0) return err({ kind: "invalid_input", issues });
    return auth.login(email, input.password);
  };
}

export function makeRegister(auth: AuthRepository) {
  return async (input: {
    email: string;
    password: string;
    displayName: string;
  }): Promise<Result<VerificationPending, AuthError>> => {
    const cleaned = {
      email: normalizeEmail(input.email),
      password: input.password,
      displayName: input.displayName.trim(),
    };
    const issues = validateRegistration(cleaned);
    if (issues.length > 0) return err({ kind: "invalid_input", issues });
    return auth.register(cleaned);
  };
}

export function makeVerifyEmail(auth: AuthRepository) {
  return async (input: {
    email: string;
    password: string;
    code: string;
  }): Promise<Result<User, VerificationError>> => {
    const code = input.code.trim();
    if (!isVerificationCode(code)) return err({ kind: "invalid_code_format" });
    return auth.verifyEmail(normalizeEmail(input.email), input.password, code);
  };
}

export function makeResendCode(auth: AuthRepository) {
  return (input: {
    email: string;
    password: string;
  }): Promise<Result<VerificationPending, VerificationError>> =>
    auth.resendCode(normalizeEmail(input.email), input.password);
}

const MIN_PASSWORD_LENGTH = 8;

export function makeRequestPasswordReset(auth: AuthRepository) {
  return async (input: {
    email: string;
  }): Promise<Result<VerificationPending, PasswordResetError>> => {
    const email = normalizeEmail(input.email);
    if (!email.includes("@")) {
      return err({
        kind: "invalid_input",
        issues: [{ field: "email", message: "Enter your university email." }],
      });
    }
    return auth.requestPasswordReset(email);
  };
}

export function makeResetPassword(auth: AuthRepository) {
  return async (input: {
    email: string;
    code: string;
    newPassword: string;
  }): Promise<Result<User, PasswordResetError>> => {
    const code = input.code.trim();
    const issues: FieldIssue[] = [];
    if (!isVerificationCode(code)) {
      issues.push({
        field: "code",
        message: "Enter the 6-digit code from the email.",
      });
    }
    if (input.newPassword.length < MIN_PASSWORD_LENGTH) {
      issues.push({
        field: "password",
        message: `Use at least ${MIN_PASSWORD_LENGTH} characters.`,
      });
    }
    if (issues.length > 0) return err({ kind: "invalid_input", issues });
    return auth.resetPassword(
      normalizeEmail(input.email),
      code,
      input.newPassword,
    );
  };
}

export function makeRestoreSession(auth: AuthRepository) {
  return () => auth.restoreSession();
}

export function makeLogout(auth: AuthRepository) {
  return () => auth.logout();
}

export function makeWatchSessionExpiry(auth: AuthRepository) {
  return (listener: () => void) => auth.onSessionExpired(listener);
}
