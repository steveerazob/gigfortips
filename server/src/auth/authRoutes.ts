import { Router, type Request, type Response } from "express";
import { Problems, sendProblem } from "../http/problems";
import { rateLimit } from "../http/rateLimit";
import * as authService from "./authService";

const emailKey = (prefix: string) => (req: Request) =>
  `${prefix}:${req.ip}|${String(req.body?.email ?? "")
    .trim()
    .toLowerCase()}`;

const loginLimit = rateLimit({
  windowMs: 60_000,
  max: 5,
  key: (req) =>
    `${req.ip}|${String(req.body?.email ?? "")
      .trim()
      .toLowerCase()}`,
});

const registerLimit = rateLimit({
  windowMs: 60_000,
  max: 5,
  key: (req) => `${req.ip}`,
});

const refreshLimit = rateLimit({
  windowMs: 60_000,
  max: 30,
  key: (req) => `refresh:${req.ip}`,
});

const verifyLimit = rateLimit({
  windowMs: 60_000,
  max: 10,
  key: emailKey("verify"),
});

const resendLimit = rateLimit({
  windowMs: 60_000,
  max: 5,
  key: emailKey("resend"),
});

const forgotLimit = rateLimit({
  windowMs: 60_000,
  max: 5,
  key: emailKey("forgot"),
});

const forgotIpLimit = rateLimit({
  windowMs: 60_000,
  max: 20,
  key: (req) => `forgot-ip:${req.ip}`,
});

const resetLimit = rateLimit({
  windowMs: 60_000,
  max: 10,
  key: emailKey("reset"),
});

function sendAuthFailure(res: Response, failure: authService.AuthFailure) {
  switch (failure.code) {
    case "INVALID_INPUT":
      sendProblem(res, Problems.validation, {
        detail: "Please fix the highlighted fields.",
        errors: failure.issues.map((issue) => ({
          detail: issue.message,
          pointer: `#/${issue.field}`,
        })),
      });
      return;
    case "EMAIL_TAKEN":
      sendProblem(res, Problems.emailTaken);
      return;
    case "INVALID_CREDENTIALS":
      sendProblem(res, Problems.invalidCredentials);
      return;
    case "EMAIL_NOT_VERIFIED":
      sendProblem(res, Problems.emailNotVerified, {
        detail: "Enter the 6-digit code we sent to your email.",
      });
      return;
    case "ALREADY_VERIFIED":
      sendProblem(res, Problems.emailAlreadyVerified);
      return;
    case "CODE_INVALID":
      sendProblem(res, Problems.verificationCodeInvalid, {
        detail: `${failure.attemptsLeft} ${failure.attemptsLeft === 1 ? "try" : "tries"} left.`,
      });
      return;
    case "CODE_EXPIRED":
      sendProblem(res, Problems.verificationCodeExpired);
      return;
    case "RESEND_TOO_SOON":
      res.setHeader("Retry-After", String(failure.retryAfterSeconds));
      sendProblem(res, Problems.tooManyRequests, {
        detail: `You can ask for a new code in ${failure.retryAfterSeconds} seconds.`,
      });
      return;
  }
}

export const authRouter = Router();

authRouter.use((req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});

authRouter.post("/register", registerLimit, async (req, res) => {
  const result = await authService.register(req.body ?? {});
  if (!result.ok) {
    sendAuthFailure(res, result);
    return;
  }
  res.status(202).json({ verification: result.verification });
});

authRouter.post("/login", loginLimit, async (req, res) => {
  const result = await authService.login(req.body ?? {});
  if (!result.ok) {
    sendAuthFailure(res, result);
    return;
  }
  res.json({ user: result.user, ...result.session });
});

authRouter.post("/verify-email", verifyLimit, async (req, res) => {
  const result = await authService.verifyEmail(req.body ?? {});
  if (!result.ok) {
    sendAuthFailure(res, result);
    return;
  }
  res.json({ user: result.user, ...result.session });
});

authRouter.post("/resend-code", resendLimit, async (req, res) => {
  const result = await authService.resendCode(req.body ?? {});
  if (!result.ok) {
    sendAuthFailure(res, result);
    return;
  }
  res.status(202).json({ verification: result.verification });
});

authRouter.post("/forgot-password", forgotIpLimit, forgotLimit, (req, res) => {
  const result = authService.forgotPassword(req.body ?? {});
  if (!result.ok) {
    sendAuthFailure(res, result);
    return;
  }
  res.status(202).json({ reset: result.reset });
});

authRouter.post("/reset-password", resetLimit, async (req, res) => {
  const result = await authService.resetPassword(req.body ?? {});
  if (!result.ok) {
    sendAuthFailure(res, result);
    return;
  }
  res.json({ user: result.user, ...result.session });
});

authRouter.post("/refresh", refreshLimit, (req, res) => {
  const result = authService.refresh(req.body ?? {});
  if (!result.ok) {
    sendProblem(res, Problems.refreshTokenInvalid);
    return;
  }
  res.json(result.session);
});

authRouter.post("/logout", refreshLimit, (req, res) => {
  authService.logout(req.body ?? {});
  res.status(204).end();
});
