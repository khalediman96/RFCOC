import express from "express";
import cookieParser from "cookie-parser";
import path from "path";
import { applySecurityMiddleware } from "./middlewares/security.middleware.js";
import { applyRequestLogging } from "./middlewares/requestLogger.middleware.js";
import { apiLimiter } from "./middlewares/rateLimiter.middleware.js";
import { errorHandler } from "./middlewares/errorHandler.middleware.js";
import routes from "./routes/index.js";

export function createApp(): express.Application {
  const app = express();

  applySecurityMiddleware(app);
  applyRequestLogging(app);
  app.use(apiLimiter);
  app.use(express.json({ limit: "2mb" }));
  app.use(cookieParser());
  app.use("/uploads", express.static(path.resolve("uploads")));

  app.get("/health", (_req, res) => res.json({ ok: true }));
  app.use("/api/v1", routes);
  app.use(errorHandler);

  return app;
}