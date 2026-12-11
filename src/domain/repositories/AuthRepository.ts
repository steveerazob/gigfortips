import type {
    LoginOutcome,
    VerificationPending,
} from "@/domain/entities/EmailVerification";
import type { User } from "@/domain/entities/User";
import type { AuthError } from "@/domain/errors/AuthError";
import type { PasswordResetError } from "@/domain/errors/PasswordResetError";
import type { VerificationError } from "@/domain/errors/VerificationError";
import type { Result } from "@/domain/result";

export interface AuthRepository {
  login(
    email: string,
    password: string,
  ): Promise<Result<LoginOutcome, AuthError>>;
  register(input: {
    email: string;
    password: string;
    displayName: string;
  }): Promise<Result<VerificationPending, AuthError>>;
  verifyEmail(
    email: string,
    password: string,
    code: string,
  ): Promise<Result<User, VerificationError>>;
  resendCode(
    email: string,
    password: string,
  ): Promise<Result<VerificationPending, VerificationError>>;
  requestPasswordReset(
    email: string,
  ): Promise<Result<VerificationPending, PasswordResetError>>;
  resetPassword(
    email: string,
    code: string,
    newPassword: string,
  ): Promise<Result<User, PasswordResetError>>;
  restoreSession(): Promise<Result<User | null, AuthError>>;
  logout(): Promise<void>;
  onSessionExpired(listener: () => void): () => void;
}
