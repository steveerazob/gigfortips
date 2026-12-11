import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import { config } from "../config";
import { transaction } from "../db";
import { emailSender } from "../mail/emailSender";
import { userRepository, type User } from "../users/userRepository";
import {
    emailCodeRepository,
    passwordResetCodeRepository,
} from "./emailCodeRepository";
import {
    hashEmailCode,
    isSameHash,
    newEmailCode,
    type CodePurpose,
} from "./emailCodes";
import { refreshTokenRepository } from "./refreshTokenRepository";
import { hashRefreshToken, newRefreshToken, signAccessToken } from "./tokens";

const BCRYPT_SALT_ROUNDS = 12;
const DUMMY_HASH = bcrypt.hashSync("my_dummy_me", BCRYPT_SALT_ROUNDS);
const MAX_EMAIL_LENGTH = 254;
const MAX_PASSWORD_BYTES = 72;
const MAX_REFRESH_TOKEN_LENGTH = 100;
const DAY_MS = 24 * 60 * 60 * 1000;

const CODE_TTL_MS = 10 * 60 * 1000;
const CODE_MAX_ATTEMPTS = 5;
const RESEND_COOLDOWN_MS = 60 * 1000;
const CODE_PATTERN = /^\d{6}$/;

export type FieldIssue = { field: string; message: string };

export type Session = { accessToken: string; refreshToken: string };

export type VerificationPending = {
  email: string;
  expiresInSeconds: number;
  resendAfterSeconds: number;
};

export type AuthFailure =
  | { ok: false; code: "INVALID_INPUT"; issues: FieldIssue[] }
  | { ok: false; code: "EMAIL_TAKEN" }
  | { ok: false; code: "INVALID_CREDENTIALS" }
  | { ok: false; code: "EMAIL_NOT_VERIFIED" }
  | { ok: false; code: "ALREADY_VERIFIED" }
  | { ok: false; code: "CODE_INVALID"; attemptsLeft: number }
  | { ok: false; code: "CODE_EXPIRED" }
  | { ok: false; code: "RESEND_TOO_SOON"; retryAfterSeconds: number };

export type AuthResult =
  | { ok: true; session: Session; user: User }
  | AuthFailure;

export type PendingResult =
  | { ok: true; verification: VerificationPending }
  | AuthFailure;

export type ResetRequestResult =
  | { ok: true; reset: VerificationPending }
  | AuthFailure;

export type RefreshResult =
  | { ok: true; session: Session }
  | { ok: false; code: "INVALID_REFRESH_TOKEN" };

const INVALID_REFRESH: RefreshResult = {
  ok: false,
  code: "INVALID_REFRESH_TOKEN",
};
const INVALID_CREDENTIALS: AuthFailure = {
  ok: false,
  code: "INVALID_CREDENTIALS",
};
const EMAIL_TAKEN: AuthFailure = { ok: false, code: "EMAIL_TAKEN" };
const ALREADY_VERIFIED: AuthFailure = { ok: false, code: "ALREADY_VERIFIED" };
const CODE_EXPIRED: AuthFailure = { ok: false, code: "CODE_EXPIRED" };

function isPasswordTooLong(password: string): boolean {
  return Buffer.byteLength(password, "utf-8") > MAX_PASSWORD_BYTES;
}

function isValidEmail(email: string): boolean {
  const parts = email.split("@");
  if (parts.length !== 2 || parts[0].length === 0) return false;
  return config.universityDomains.includes(parts[1]);
}

function asTrimmedString(value: unknown): string | null {
  return typeof value === "string" ? value.trim() : null;
}

function emailIssues(email: string): FieldIssue[] {
  if (email === "") return [{ field: "email", message: "Email is required." }];
  if (email.length > MAX_EMAIL_LENGTH) {
    return [{ field: "email", message: "Email is too long." }];
  }
  if (!isValidEmail(email)) {
    return [
      { field: "email", message: "Use a valid university email address." },
    ];
  }
  return [];
}

function newPasswordIssues(password: string, field: string): FieldIssue[] {
  if (password === "") return [{ field, message: "Password is required." }];
  if (password.length < 8) {
    return [{ field, message: "Password must be at least 8 characters long." }];
  }
  if (isPasswordTooLong(password)) {
    return [{ field, message: "Password is too long." }];
  }
  return [];
}

function readCredentials(input: { email?: unknown; password?: unknown }) {
  const email = asTrimmedString(input.email)?.toLowerCase() ?? "";
  const password = typeof input.password === "string" ? input.password : "";
  const issues: FieldIssue[] = [];
  if (email === "") {
    issues.push({ field: "email", message: "Email is required." });
  }
  if (password === "") {
    issues.push({ field: "password", message: "Password is required." });
  } else if (isPasswordTooLong(password)) {
    issues.push({ field: "password", message: "Password is too long." });
  }
  return { email, password, issues };
}

async function checkCredentials(
  email: string,
  password: string,
): Promise<{ user: User; verified: boolean } | undefined> {
  const credentials = userRepository.findCredentialsByEmail(email);
  const passwordOk = await bcrypt.compare(
    password,
    credentials?.passwordHash ?? DUMMY_HASH,
  );
  return credentials && passwordOk
    ? { user: credentials.user, verified: credentials.emailVerified }
    : undefined;
}

function issueSession(
  userId: string,
  familyId: string = randomUUID(),
): Session {
  const refreshToken = newRefreshToken();
  const now = new Date();
  refreshTokenRepository.insert({
    id: randomUUID(),
    userId,
    familyId,
    tokenHash: hashRefreshToken(refreshToken),
    createdAt: now.toISOString(),
    expiresAt: new Date(
      now.getTime() + config.refreshTokenTtlDays * DAY_MS,
    ).toISOString(),
  });
  return { accessToken: signAccessToken(userId), refreshToken };
}

const CODE_REPOSITORIES = {
  verify: emailCodeRepository,
  reset: passwordResetCodeRepository,
} as const;

function secondsUntil(iso: string | undefined, plusMs = 0): number {
  if (!iso) return 0;
  return Math.max(0, Math.ceil((Date.parse(iso) + plusMs - Date.now()) / 1000));
}

function pendingFor(user: User): VerificationPending {
  const record = emailCodeRepository.find(user.id);
  return {
    email: user.email,
    expiresInSeconds: secondsUntil(record?.expiresAt),
    resendAfterSeconds: secondsUntil(record?.lastSentAt, RESEND_COOLDOWN_MS),
  };
}

function hasUsableCode(userId: string): boolean {
  const record = emailCodeRepository.find(userId);
  return (
    record !== undefined &&
    record.expiresAt > new Date().toISOString() &&
    record.attempts < CODE_MAX_ATTEMPTS
  );
}

async function sendCode(
  purpose: CodePurpose,
  user: User,
): Promise<{ sent: true } | { sent: false; retryAfterSeconds: number }> {
  const codes = CODE_REPOSITORIES[purpose];
  const previous = codes.find(user.id);
  const wait = secondsUntil(previous?.lastSentAt, RESEND_COOLDOWN_MS);
  if (wait > 0) return { sent: false, retryAfterSeconds: wait };

  const code = newEmailCode();
  const now = Date.now();
  codes.save({
    userId: user.id,
    codeHash: hashEmailCode(purpose, user.id, code),
    expiresAt: new Date(now + CODE_TTL_MS).toISOString(),
    sentAt: new Date(now).toISOString(),
  });

  const message = {
    to: user.email,
    displayName: user.displayName,
    code,
    expiresInMinutes: CODE_TTL_MS / 60_000,
  };
  try {
    if (purpose === "verify") await emailSender.sendVerificationCode(message);
    else await emailSender.sendPasswordResetCode(message);
  } catch (error) {
    console.error(`Could not send the ${purpose} code email:`, error);
  }
  return { sent: true };
}

export async function register(input: {
  email?: unknown;
  password?: unknown;
  displayName?: unknown;
}): Promise<PendingResult> {
  const email = asTrimmedString(input.email)?.toLowerCase() ?? "";
  const password = typeof input.password === "string" ? input.password : "";
  const name = asTrimmedString(input.displayName) ?? "";

  const issues: FieldIssue[] = [
    ...emailIssues(email),
    ...newPasswordIssues(password, "password"),
  ];

  if (name.length < 2 || name.length > 40) {
    issues.push({
      field: "displayName",
      message: "Name must be between 2 and 40 characters long.",
    });
  }

  if (issues.length > 0) {
    return { ok: false, code: "INVALID_INPUT", issues };
  }

  const existing = userRepository.findCredentialsByEmail(email);
  if (existing?.emailVerified) return EMAIL_TAKEN;

  const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

  let user: User;
  if (existing) {
    if (
      !userRepository.replaceUnverified(existing.user.id, passwordHash, name)
    ) {
      return EMAIL_TAKEN;
    }
    user = { ...existing.user, displayName: name };
  } else {
    user = {
      id: randomUUID(),
      email,
      displayName: name,
      createdAt: new Date().toISOString(),
    };
    if (userRepository.create(user, passwordHash) === "email_taken") {
      return EMAIL_TAKEN;
    }
  }

  await sendCode("verify", user);
  return { ok: true, verification: pendingFor(user) };
}

export async function login(input: {
  email?: unknown;
  password?: unknown;
}): Promise<AuthResult> {
  const { email, password, issues } = readCredentials(input);
  if (issues.length > 0) {
    return { ok: false, code: "INVALID_INPUT", issues };
  }

  const account = await checkCredentials(email, password);
  if (!account) return INVALID_CREDENTIALS;

  if (!account.verified) {
    if (!hasUsableCode(account.user.id)) await sendCode("verify", account.user);
    return { ok: false, code: "EMAIL_NOT_VERIFIED" };
  }

  return {
    ok: true,
    session: issueSession(account.user.id),
    user: account.user,
  };
}

export async function verifyEmail(input: {
  email?: unknown;
  password?: unknown;
  code?: unknown;
}): Promise<AuthResult> {
  const { email, password, issues } = readCredentials(input);
  const code = asTrimmedString(input.code) ?? "";
  if (!CODE_PATTERN.test(code)) {
    issues.push({ field: "code", message: "Enter the 6-digit code." });
  }
  if (issues.length > 0) {
    return { ok: false, code: "INVALID_INPUT", issues };
  }

  const account = await checkCredentials(email, password);
  if (!account) return INVALID_CREDENTIALS;
  if (account.verified) return ALREADY_VERIFIED;

  const userId = account.user.id;
  const record = emailCodeRepository.find(userId);
  const now = new Date().toISOString();
  if (
    !record ||
    record.expiresAt <= now ||
    record.attempts >= CODE_MAX_ATTEMPTS
  ) {
    return CODE_EXPIRED;
  }

  if (!isSameHash(record.codeHash, hashEmailCode("verify", userId, code))) {
    const attempts = emailCodeRepository.recordFailedAttempt(userId);
    const attemptsLeft = CODE_MAX_ATTEMPTS - attempts;
    return attemptsLeft > 0
      ? { ok: false, code: "CODE_INVALID", attemptsLeft }
      : CODE_EXPIRED;
  }

  return transaction((): AuthResult => {
    if (!userRepository.markVerified(userId, now)) return ALREADY_VERIFIED;
    emailCodeRepository.remove(userId);
    return { ok: true, session: issueSession(userId), user: account.user };
  });
}

export async function resendCode(input: {
  email?: unknown;
  password?: unknown;
}): Promise<PendingResult> {
  const { email, password, issues } = readCredentials(input);
  if (issues.length > 0) {
    return { ok: false, code: "INVALID_INPUT", issues };
  }

  const account = await checkCredentials(email, password);
  if (!account) return INVALID_CREDENTIALS;
  if (account.verified) return ALREADY_VERIFIED;

  const sent = await sendCode("verify", account.user);
  if (!sent.sent) {
    return {
      ok: false,
      code: "RESEND_TOO_SOON",
      retryAfterSeconds: sent.retryAfterSeconds,
    };
  }
  return { ok: true, verification: pendingFor(account.user) };
}

export function forgotPassword(input: { email?: unknown }): ResetRequestResult {
  const email = asTrimmedString(input.email)?.toLowerCase() ?? "";
  const issues = emailIssues(email);
  if (issues.length > 0) return { ok: false, code: "INVALID_INPUT", issues };

  const account = userRepository.findCredentialsByEmail(email);
  if (account) {
    setImmediate(() => {
      sendCode("reset", account.user).catch((error) =>
        console.error("Could not create a password reset code:", error),
      );
    });
  }

  return {
    ok: true,
    reset: {
      email,
      expiresInSeconds: CODE_TTL_MS / 1000,
      resendAfterSeconds: RESEND_COOLDOWN_MS / 1000,
    },
  };
}

export async function resetPassword(input: {
  email?: unknown;
  code?: unknown;
  newPassword?: unknown;
}): Promise<AuthResult> {
  const email = asTrimmedString(input.email)?.toLowerCase() ?? "";
  const code = asTrimmedString(input.code) ?? "";
  const newPassword =
    typeof input.newPassword === "string" ? input.newPassword : "";

  const issues: FieldIssue[] = [];
  if (email === "") {
    issues.push({ field: "email", message: "Email is required." });
  }
  if (!CODE_PATTERN.test(code)) {
    issues.push({ field: "code", message: "Enter the 6-digit code." });
  }
  issues.push(...newPasswordIssues(newPassword, "newPassword"));
  if (issues.length > 0) return { ok: false, code: "INVALID_INPUT", issues };

  const account = userRepository.findCredentialsByEmail(email);
  if (!account) return CODE_EXPIRED;

  const userId = account.user.id;
  const codes = passwordResetCodeRepository;
  const record = codes.find(userId);
  if (
    !record ||
    record.expiresAt <= new Date().toISOString() ||
    record.attempts >= CODE_MAX_ATTEMPTS
  ) {
    return CODE_EXPIRED;
  }

  const codeHash = hashEmailCode("reset", userId, code);
  if (!isSameHash(record.codeHash, codeHash)) {
    const attempts = codes.recordFailedAttempt(userId);
    const attemptsLeft = CODE_MAX_ATTEMPTS - attempts;
    return attemptsLeft > 0
      ? { ok: false, code: "CODE_INVALID", attemptsLeft }
      : CODE_EXPIRED;
  }

  const passwordHash = await bcrypt.hash(newPassword, BCRYPT_SALT_ROUNDS);
  const now = new Date().toISOString();

  return transaction((): AuthResult => {
    if (!codes.consume(userId, codeHash)) return CODE_EXPIRED;
    userRepository.updatePassword(userId, passwordHash);
    userRepository.markVerified(userId, now);
    emailCodeRepository.remove(userId);
    refreshTokenRepository.revokeAllForUser(userId, now);
    return { ok: true, session: issueSession(userId), user: account.user };
  });
}

export function refresh(input: { refreshToken?: unknown }): RefreshResult {
  const token = input.refreshToken;
  if (
    typeof token !== "string" ||
    token.length === 0 ||
    token.length > MAX_REFRESH_TOKEN_LENGTH
  ) {
    return INVALID_REFRESH;
  }

  const record = refreshTokenRepository.findByHash(hashRefreshToken(token));
  if (!record) return INVALID_REFRESH;

  const now = new Date().toISOString();
  if (record.revokedAt || record.expiresAt <= now) return INVALID_REFRESH;

  if (record.usedAt) {
    console.warn(
      `Refresh token reuse detected; revoking session family ${record.familyId}`,
    );
    refreshTokenRepository.revokeFamily(record.familyId, now);
    return INVALID_REFRESH;
  }

  return transaction((): RefreshResult => {
    if (!refreshTokenRepository.markUsed(record.id, now)) {
      refreshTokenRepository.revokeFamily(record.familyId, now);
      return INVALID_REFRESH;
    }
    if (!userRepository.findById(record.userId)) return INVALID_REFRESH;
    return { ok: true, session: issueSession(record.userId, record.familyId) };
  });
}

export function logout(input: { refreshToken?: unknown }): void {
  const token = input.refreshToken;
  if (
    typeof token !== "string" ||
    token.length === 0 ||
    token.length > MAX_REFRESH_TOKEN_LENGTH
  ) {
    return;
  }
  const record = refreshTokenRepository.findByHash(hashRefreshToken(token));
  if (record) {
    refreshTokenRepository.revokeFamily(
      record.familyId,
      new Date().toISOString(),
    );
  }
}
