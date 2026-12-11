import { tokenStorage } from "@/data/local/tokenStorage";
import { userSnapshot } from "@/data/local/userSnapshot";
import {
    onSessionExpired,
    request,
    type HttpError,
} from "@/data/remote/httpClient";
import { isCount, isObject } from "@/data/remote/json";
import { ProblemType } from "@/data/remote/problemTypes";
import type {
    LoginOutcome,
    VerificationPending,
} from "@/domain/entities/EmailVerification";
import type { User } from "@/domain/entities/User";
import type { AuthError } from "@/domain/errors/AuthError";
import type { PasswordResetError } from "@/domain/errors/PasswordResetError";
import type { VerificationError } from "@/domain/errors/VerificationError";
import type { AuthRepository } from "@/domain/repositories/AuthRepository";
import { err, ok, type Result } from "@/domain/result";

type AuthResponseDto = {
  user?: unknown;
  accessToken?: unknown;
  refreshToken?: unknown;
};
type PendingResponseDto = { verification?: unknown };
type ResetRequestResponseDto = { reset?: unknown };
type MeResponseDto = { user: unknown };

export class AuthRepositoryImpl implements AuthRepository {
  async login(
    email: string,
    password: string,
  ): Promise<Result<LoginOutcome, AuthError>> {
    const result = await request<AuthResponseDto>("/auth/login", {
      method: "POST",
      body: { email, password },
    });

    if (!result.ok && isProblem(result.error, ProblemType.emailNotVerified)) {
      return ok({ status: "verificationRequired", email });
    }

    const session = await this.startSession(result);
    return session.ok
      ? ok({ status: "signedIn", user: session.value })
      : err(session.error);
  }

  async register(input: {
    email: string;
    password: string;
    displayName: string;
  }): Promise<Result<VerificationPending, AuthError>> {
    const result = await request<PendingResponseDto>("/auth/register", {
      method: "POST",
      body: input,
    });
    if (!result.ok) return err(toAuthError(result.error));
    const pending = toPending(result.value?.verification);
    return pending ? ok(pending) : err({ kind: "unexpected" });
  }

  async verifyEmail(
    email: string,
    password: string,
    code: string,
  ): Promise<Result<User, VerificationError>> {
    const result = await request<AuthResponseDto>("/auth/verify-email", {
      method: "POST",
      body: { email, password, code },
    });
    if (!result.ok) return err(toVerificationError(result.error, "verify"));
    const user = await this.saveSession(result.value);
    return user ? ok(user) : err({ kind: "unexpected" });
  }

  async resendCode(
    email: string,
    password: string,
  ): Promise<Result<VerificationPending, VerificationError>> {
    const result = await request<PendingResponseDto>("/auth/resend-code", {
      method: "POST",
      body: { email, password },
    });
    if (!result.ok) return err(toVerificationError(result.error, "resend"));
    const pending = toPending(result.value?.verification);
    return pending ? ok(pending) : err({ kind: "unexpected" });
  }

  async requestPasswordReset(
    email: string,
  ): Promise<Result<VerificationPending, PasswordResetError>> {
    const result = await request<ResetRequestResponseDto>(
      "/auth/forgot-password",
      { method: "POST", body: { email } },
    );
    if (!result.ok) return err(toResetError(result.error));
    const pending = toPending(result.value?.reset);
    return pending ? ok(pending) : err({ kind: "unexpected" });
  }

  async resetPassword(
    email: string,
    code: string,
    newPassword: string,
  ): Promise<Result<User, PasswordResetError>> {
    const result = await request<AuthResponseDto>("/auth/reset-password", {
      method: "POST",
      body: { email, code, newPassword },
    });
    if (!result.ok) return err(toResetError(result.error));
    const user = await this.saveSession(result.value);
    return user ? ok(user) : err({ kind: "unexpected" });
  }

  async restoreSession(): Promise<Result<User | null, AuthError>> {
    const session = await tokenStorage.get();
    if (!session) return ok(null);

    const result = await request<MeResponseDto>("/users/me");

    if (result.ok) {
      const user = toUser(result.value?.user);
      if (!user) return err({ kind: "unexpected" });
      await userSnapshot.save(user);
      return ok(user);
    }

    if (isSessionProblem(result.error)) {
      await tokenStorage.clear();
      await userSnapshot.clear();
      return ok(null);
    }

    if (isUnreachable(result.error)) {
      const cached = await userSnapshot.load();
      if (cached) return ok(cached);
    }

    return err(toAuthError(result.error));
  }

  async logout(): Promise<void> {
    const session = await tokenStorage.get();
    await tokenStorage.clear();
    await userSnapshot.clear();
    if (session) {
      void request("/auth/logout", {
        method: "POST",
        body: { refreshToken: session.refreshToken },
      });
    }
  }

  onSessionExpired(listener: () => void): () => void {
    return onSessionExpired(() => {
      void userSnapshot.clear();
      listener();
    });
  }

  private async startSession(
    result: Result<AuthResponseDto, HttpError>,
  ): Promise<Result<User, AuthError>> {
    if (!result.ok) return err(toAuthError(result.error));
    const user = await this.saveSession(result.value);
    return user ? ok(user) : err({ kind: "unexpected" });
  }

  private async saveSession(
    value: AuthResponseDto | undefined,
  ): Promise<User | null> {
    const user = toUser(value?.user);
    const accessToken = value?.accessToken;
    const refreshToken = value?.refreshToken;

    if (
      !user ||
      typeof accessToken !== "string" ||
      typeof refreshToken !== "string"
    ) {
      return null;
    }

    const saved = await tokenStorage.save({ accessToken, refreshToken });
    if (!saved) return null;

    await userSnapshot.save(user);
    return user;
  }
}

function toUser(d: unknown): User | null {
  if (!isObject(d)) return null;
  if (
    typeof d.id !== "string" ||
    typeof d.email !== "string" ||
    typeof d.displayName !== "string" ||
    typeof d.createdAt !== "string"
  ) {
    return null;
  }
  return {
    id: d.id,
    email: d.email,
    displayName: d.displayName,
    createdAt: d.createdAt,
  };
}

function toPending(d: unknown): VerificationPending | null {
  if (!isObject(d)) return null;
  if (
    typeof d.email !== "string" ||
    !isCount(d.expiresInSeconds) ||
    !isCount(d.resendAfterSeconds)
  ) {
    return null;
  }
  return {
    email: d.email,
    expiresInSeconds: d.expiresInSeconds,
    resendAfterSeconds: d.resendAfterSeconds,
  };
}

function isProblem(error: HttpError, type: string): boolean {
  return error.kind === "problem" && error.type === type;
}

function isSessionProblem(error: HttpError): boolean {
  return (
    isProblem(error, ProblemType.authRequired) ||
    isProblem(error, ProblemType.sessionExpired)
  );
}

function isUnreachable(error: HttpError): boolean {
  return (
    error.kind === "offline" ||
    error.kind === "timeout" ||
    (error.kind === "problem" && error.status >= 500)
  );
}

function pointerToField(pointer: string): string {
  return pointer.startsWith("#/") ? pointer.slice(2) : pointer;
}

function toAuthError(error: HttpError): AuthError {
  switch (error.kind) {
    case "offline":
    case "timeout":
      return { kind: "unavailable" };
    case "problem":
      switch (error.type) {
        case ProblemType.validation:
          return {
            kind: "invalid_input",
            issues: error.errors.map((e) => ({
              field: pointerToField(e.pointer),
              message: e.detail,
            })),
          };
        case ProblemType.emailTaken:
          return { kind: "email_taken" };
        case ProblemType.invalidCredentials:
          return { kind: "invalid_credentials" };
        case ProblemType.tooManyRequests:
          return { kind: "too_many_attempts" };
        default:
          return { kind: "unexpected" };
      }
    default:
      return { kind: "unexpected" };
  }
}

function toVerificationError(
  error: HttpError,
  during: "verify" | "resend",
): VerificationError {
  if (isUnreachable(error)) return { kind: "unavailable" };
  if (error.kind !== "problem") return { kind: "unexpected" };
  switch (error.type) {
    case ProblemType.verificationCodeInvalid:
      return { kind: "code_invalid" };
    case ProblemType.verificationCodeExpired:
      return { kind: "code_expired" };
    case ProblemType.emailAlreadyVerified:
      return { kind: "already_verified" };
    case ProblemType.invalidCredentials:
      return { kind: "invalid_credentials" };
    case ProblemType.validation:
      return { kind: "invalid_code_format" };
    case ProblemType.tooManyRequests:
      return during === "resend"
        ? { kind: "resend_too_soon" }
        : { kind: "too_many_attempts" };
    default:
      return { kind: "unexpected" };
  }
}

function resetField(field: string): string {
  return field === "newPassword" ? "password" : field;
}

function toResetError(error: HttpError): PasswordResetError {
  if (isUnreachable(error)) return { kind: "unavailable" };
  if (error.kind !== "problem") return { kind: "unexpected" };
  switch (error.type) {
    case ProblemType.validation:
      return {
        kind: "invalid_input",
        issues: error.errors.map((e) => ({
          field: resetField(pointerToField(e.pointer)),
          message: e.detail,
        })),
      };
    case ProblemType.verificationCodeInvalid:
      return { kind: "code_invalid" };
    case ProblemType.verificationCodeExpired:
      return { kind: "code_expired" };
    case ProblemType.tooManyRequests:
      return { kind: "too_many_attempts" };
    default:
      return { kind: "unexpected" };
  }
}
