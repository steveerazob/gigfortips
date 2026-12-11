import { Router, type Response } from "express";
import { requireAuth } from "../auth/requireAuth";
import { Problems, sendProblem, type FieldError } from "../http/problems";
import { rateLimit } from "../http/rateLimit";
import { ratingService } from "../ratings/ratingService";
import { GIG_CATEGORIES } from "./categories";
import {
    gigService,
    type FieldIssue,
    type GigActionResult,
    type ListGigsResult,
} from "./gigService";
import { tipGuide } from "./tipGuide";

function toFieldErrors(issues: FieldIssue[]): FieldError[] {
  return issues.map((issue) => ({
    detail: issue.message,
    pointer: `#/${issue.field}`,
  }));
}

function bodyObject(body: unknown): Record<string, unknown> {
  return typeof body === "object" && body !== null && !Array.isArray(body)
    ? (body as Record<string, unknown>)
    : {};
}

function sendListResult(res: Response, result: ListGigsResult) {
  if (result.ok) {
    res.json({ gigs: result.gigs, nextPageToken: result.nextPageToken });
    return;
  }
  if (result.code === "INVALID_INPUT") {
    sendProblem(res, Problems.validation, {
      errors: toFieldErrors(result.issues),
    });
  } else {
    sendProblem(res, Problems.invalidPageToken);
  }
}

function sendActionResult(res: Response, result: GigActionResult) {
  if (result.ok) {
    res.json(result.gig);
    return;
  }
  switch (result.code) {
    case "NOT_FOUND":
      sendProblem(res, Problems.gigNotFound);
      return;
    case "OWN_GIG":
      sendProblem(res, Problems.cannotAcceptOwnGig);
      return;
    case "NOT_OWNER":
      sendProblem(res, Problems.notGigOwner);
      return;
    case "NOT_WORKER":
      sendProblem(res, Problems.notGigWorker);
      return;
    case "ALREADY_ACCEPTED":
      sendProblem(res, Problems.gigAlreadyAccepted);
      return;
    case "ALREADY_RELEASED":
      sendProblem(res, Problems.gigAlreadyReleased);
      return;
    case "NOT_IN_PROGRESS":
      sendProblem(res, Problems.gigNotInProgress);
      return;
    case "INVALID_INPUT":
      sendProblem(res, Problems.validation, {
        errors: toFieldErrors(result.issues),
      });
      return;
  }
}

const postLimit = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 10,
  key: (req) => `gig-post:${req.res?.locals.userId ?? req.ip}`,
});

export const gigRouter = Router();

gigRouter.use(requireAuth);
gigRouter.post("/", postLimit, (req, res) => {
  const userId: string = res.locals.userId;
  const result = gigService.create(
    userId,
    req.get("Idempotency-Key"),
    bodyObject(req.body),
  );

  if (result.ok) {
    if (result.replayed) res.setHeader("Idempotent-Replayed", "true");
    res.status(201).location(`/v1/gigs/${result.gig.id}`).json(result.gig);
    return;
  }

  switch (result.code) {
    case "INVALID_INPUT":
      sendProblem(res, Problems.validation, {
        errors: toFieldErrors(result.issues),
      });
      return;
    case "INVALID_IDEMPOTENCY_KEY":
      sendProblem(res, Problems.idempotencyKeyInvalid);
      return;
    case "IDEMPOTENCY_KEY_REUSED":
      sendProblem(res, Problems.idempotencyKeyReused);
      return;
  }
});

gigRouter.get("/", (req, res) => {
  sendListResult(
    res,
    gigService.listFeed(res.locals.userId, {
      category: req.query.category,
      pageSize: req.query.pageSize,
      pageToken: req.query.pageToken,
    }),
  );
});

gigRouter.get("/:id", (req, res) => {
  const result = gigService.getById(res.locals.userId, req.params.id);
  if (!result.ok) {
    sendProblem(res, Problems.gigNotFound);
    return;
  }
  res.json(result.gig);
});

gigRouter.post("/:id/accept", (req, res) => {
  sendActionResult(res, gigService.accept(res.locals.userId, req.params.id));
});

gigRouter.post("/:id/cancel", (req, res) => {
  sendActionResult(
    res,
    gigService.cancel(res.locals.userId, req.params.id, bodyObject(req.body)),
  );
});

gigRouter.post("/:id/release", (req, res) => {
  sendActionResult(
    res,
    gigService.release(res.locals.userId, req.params.id, bodyObject(req.body)),
  );
});

gigRouter.post("/:id/complete", (req, res) => {
  sendActionResult(res, gigService.complete(res.locals.userId, req.params.id));
});

gigRouter.put("/:id/rating", (req, res) => {
  const result = ratingService.rate(res.locals.userId, req.params.id, req.body);
  if (result.ok) {
    res.json({ stars: result.stars });
    return;
  }
  switch (result.code) {
    case "NOT_FOUND":
      sendProblem(res, Problems.gigNotFound);
      return;
    case "NOT_COMPLETED":
      sendProblem(res, Problems.gigNotCompleted);
      return;
    case "ALREADY_RATED":
      sendProblem(res, Problems.gigAlreadyRated);
      return;
    case "INVALID_INPUT":
      sendProblem(res, Problems.validation, {
        errors: [{ detail: "Choose from 1 to 5 stars.", pointer: "#/stars" }],
      });
      return;
  }
});

export const meRouter = Router();

meRouter.use(requireAuth);
meRouter.use((req, res, next) => {
  res.setHeader("Cache-Control", "private, no-store");
  next();
});

meRouter.get("/gigs", (req, res) => {
  sendListResult(
    res,
    gigService.listMine(res.locals.userId, {
      role: req.query.role,
      pageSize: req.query.pageSize,
      pageToken: req.query.pageToken,
    }),
  );
});

meRouter.get("/summary", (req, res) => {
  res.json(gigService.summary(res.locals.userId));
});

export const gigCategoryRouter = Router();

gigCategoryRouter.get("/", requireAuth, (req, res) => {
  res.json({ categories: GIG_CATEGORIES });
});

gigCategoryRouter.get("/tip-guide", requireAuth, (req, res) => {
  res.setHeader("Cache-Control", "private, max-age=300");
  res.json({ tipGuide: tipGuide() });
});
