import type { ErrorRequestHandler, Request, Response } from "express";

export type FieldError = { detail: string; pointer: string };

type Problem = {
  status: number;
  code: string;
  title: string;
};

export const Problems = {
  validation: {
    status: 422,
    code: "validation-error",
    title: "Your request has invalid data.",
  },
  invalidJson: {
    status: 400,
    code: "invalid-json",
    title: "The request body is not valid JSON.",
  },
  emailTaken: {
    status: 409,
    code: "email-taken",
    title: "This email is already registered.",
  },
  invalidCredentials: {
    status: 401,
    code: "invalid-credentials",
    title: "Invalid email or password.",
  },
  authRequired: {
    status: 401,
    code: "auth-required",
    title: "Please sign in to continue.",
  },
  sessionExpired: {
    status: 401,
    code: "session-expired",
    title: "Your session has expired. Please sign in again.",
  },
  refreshTokenInvalid: {
    status: 401,
    code: "refresh-token-invalid",
    title: "Your session has ended. Please sign in again.",
  },
  emailNotVerified: {
    status: 403,
    code: "email-not-verified",
    title: "Verify your email to continue.",
  },
  emailAlreadyVerified: {
    status: 409,
    code: "email-already-verified",
    title: "This email is already verified. Sign in instead.",
  },
  verificationCodeInvalid: {
    status: 400,
    code: "verification-code-invalid",
    title: "That code isn't right.",
  },
  verificationCodeExpired: {
    status: 400,
    code: "verification-code-expired",
    title: "This code has expired. Ask for a new one.",
  },
  userNotFound: {
    status: 404,
    code: "user-not-found",
    title: "User not found",
  },
  notFound: {
    status: 404,
    code: "not-found",
    title: "This endpoint does not exist.",
  },
  internal: {
    status: 500,
    code: "internal-error",
    title: "Something went wrong. Please try again.",
  },
  payloadTooLarge: {
    status: 413,
    code: "payload-too-large",
    title: "The request body is too large.",
  },
  tooManyRequests: {
    status: 429,
    code: "too-many-requests",
    title: "Too many attempts. Please wait and try again.",
  },
  // --- Gigs ---
  gigNotFound: {
    status: 404,
    code: "gig-not-found",
    title: "This gig is not available.",
  },
  invalidPageToken: {
    status: 400,
    code: "invalid-page-token",
    title: "The page token is not valid for this request.",
  },
  idempotencyKeyInvalid: {
    status: 400,
    code: "idempotency-key-invalid",
    title: "Send an Idempotency-Key header with a UUID.",
  },
  idempotencyKeyReused: {
    status: 409,
    code: "idempotency-key-reused",
    title: "This Idempotency-Key was already used with different data.",
  },
  cannotAcceptOwnGig: {
    status: 403,
    code: "own-gig",
    title: "You can't accept your own gig.",
  },
  // Lo usan cancelar y completar: solo quien publicó el gig puede hacerlo.
  notGigOwner: {
    status: 403,
    code: "not-gig-owner",
    title: "Only the person who posted this gig can do this.",
  },
  gigAlreadyAccepted: {
    status: 409,
    code: "gig-already-accepted",
    title: "A student already accepted this gig. Send a reason to cancel it.",
  },
  notGigWorker: {
    status: 403,
    code: "not-gig-worker",
    title: "Only the student doing this gig can release it.",
  },
  gigAlreadyReleased: {
    status: 409,
    code: "gig-already-released",
    title: "You released this gig, so you can't accept it again.",
  },
  gigNotInProgress: {
    status: 409,
    code: "gig-not-in-progress",
    title: "This gig isn't in progress anymore.",
  },
  gigNotCompleted: {
    status: 409,
    code: "gig-not-completed",
    title: "You can't rate this gig.",
  },
  gigAlreadyRated: {
    status: 409,
    code: "gig-already-rated",
    title: "You already rated this gig. Ratings are final.",
  },
} satisfies Record<string, Problem>;

export function sendProblem(
  res: Response,
  problem: Problem,
  extra: { detail?: string; errors?: FieldError[] } = {},
) {
  res
    .status(problem.status)
    .type("application/problem+json")
    .json({
      type: `urn:gigfortips:problem:${problem.code}`,
      title: problem.title,
      status: problem.status,
      ...(extra.detail ? { detail: extra.detail } : {}),
      ...(extra.errors && extra.errors.length > 0
        ? { errors: extra.errors }
        : {}),
    });
}

export function notFoundHandler(req: Request, res: Response) {
  sendProblem(res, Problems.notFound);
}

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (err?.type === "entity.parse.failed") {
    sendProblem(res, Problems.invalidJson);
    return;
  }
  if (err?.type === "entity.too.large") {
    sendProblem(res, Problems.payloadTooLarge);
    return;
  }
  console.error(err);
  sendProblem(res, Problems.internal);
};
