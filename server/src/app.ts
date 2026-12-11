import express from "express";
import { authRouter } from "./auth/authRoutes";
import { gigCategoryRouter, gigRouter, meRouter } from "./gigs/gigRoutes";
import { errorHandler, notFoundHandler } from "./http/problems";
import { meProfileRouter } from "./users/profileRoutes";
import { userRouter } from "./users/userRoutes";

export function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "10kb" }));

  app.get("/health", (req, res) => {
    res.json({ ok: true, time: new Date().toISOString() });
  });

  const v1 = express.Router();
  v1.use("/auth", authRouter);
  v1.use("/users", userRouter);
  v1.use("/gigs", gigRouter);
  v1.use("/me", meRouter);
  v1.use("/me", meProfileRouter);
  v1.use("/gig-categories", gigCategoryRouter);
  app.use("/v1", v1);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
