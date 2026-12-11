import { Router } from "express";
import { requireAuth } from "../auth/requireAuth";
import { Problems, sendProblem } from "../http/problems";
import { profileService } from "./profileService";
import * as userService from "./userService";

export const userRouter = Router();

userRouter.get("/me", requireAuth, (req, res) => {
  const user = userService.getUser(res.locals.userId);
  if (!user) {
    sendProblem(res, Problems.userNotFound);
    return;
  }
  res.json({ user });
});

userRouter.get("/:id/profile", requireAuth, (req, res) => {
  res.setHeader("Cache-Control", "private, no-store");
  const id = typeof req.params.id === "string" ? req.params.id : "";
  const result = profileService.getPublic(id);
  if (!result.ok) {
    sendProblem(res, Problems.userNotFound);
    return;
  }
  res.json({ profile: result.profile });
});
