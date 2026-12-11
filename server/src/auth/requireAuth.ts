import type { NextFunction, Request, Response } from "express";
import { Problems, sendProblem } from "../http/problems";
import { verifyToken } from "./tokens";

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    sendProblem(res, Problems.authRequired);
    return;
  }

  const userId = verifyToken(header.slice("Bearer ".length));
  if (!userId) {
    sendProblem(res, Problems.sessionExpired);
    return;
  }

  res.locals.userId = userId;
  next();
}
