import type { NextFunction, Request, Response } from "express";
import { Problems, sendProblem } from "./problems";

type Options = {
  windowMs: number;
  max: number;
  key: (req: Request) => string;
};

export function rateLimit({ windowMs, max, key }: Options) {
  const attempts = new Map<string, number[]>();

  setInterval(() => {
    const now = Date.now();
    for (const [k, times] of attempts) {
      const recent = times.filter((t) => now - t < windowMs);
      if (recent.length === 0) attempts.delete(k);
      else attempts.set(k, recent);
    }
  }, windowMs).unref();

  return (req: Request, res: Response, next: NextFunction) => {
    const k = key(req);
    const now = Date.now();
    const recent = (attempts.get(k) ?? []).filter((t) => now - t < windowMs);

    if (recent.length >= max) {
      const retryAfterSeconds = Math.ceil(
        (windowMs - (now - recent[0])) / 1000,
      );
      res.setHeader("Retry-After", String(retryAfterSeconds));
      sendProblem(res, Problems.tooManyRequests, {
        detail: `Try again in ${retryAfterSeconds} seconds.`,
      });
      return;
    }

    recent.push(now);
    attempts.set(k, recent);
    next();
  };
}
