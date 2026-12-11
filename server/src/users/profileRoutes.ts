import { Router } from "express";
import { requireAuth } from "../auth/requireAuth";
import { Problems, sendProblem } from "../http/problems";
import { rateLimit } from "../http/rateLimit";
import { profileService } from "./profileService";

export const meProfileRouter = Router();

meProfileRouter.use(requireAuth);
meProfileRouter.use((req, res, next) => {
  res.setHeader("Cache-Control", "private, no-store");
  next();
});

const profileLimit = rateLimit({
  windowMs: 60_000,
  max: 20,
  key: (req) => `profile:${req.res?.locals.userId ?? req.ip}`,
});

meProfileRouter.get("/profile", (req, res) => {
  const result = profileService.getMine(res.locals.userId);
  if (!result.ok) {
    sendProblem(res, Problems.userNotFound);
    return;
  }
  res.json({ profile: result.profile });
});

meProfileRouter.patch("/profile", profileLimit, (req, res) => {
  const body =
    typeof req.body === "object" &&
    req.body !== null &&
    !Array.isArray(req.body)
      ? (req.body as Record<string, unknown>)
      : {};
  const result = profileService.updateMine(res.locals.userId, body);

  if (result.ok) {
    res.json({ profile: result.profile });
    return;
  }
  if (result.code === "INVALID_INPUT") {
    sendProblem(res, Problems.validation, {
      detail: "Please fix the highlighted fields.",
      errors: result.issues.map((issue) => ({
        detail: issue.message,
        pointer: `#/${issue.field}`,
      })),
    });
    return;
  }
  sendProblem(res, Problems.userNotFound);
});
