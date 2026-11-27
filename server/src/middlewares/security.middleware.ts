import helmet from "helmet";
import cors from "cors";
import hpp from "hpp";
import mongoSanitize from "express-mongo-sanitize";
import type { Express } from "express";
import { corsOrigins } from "../config/env.js";

export function applySecurityMiddleware(app: Express): void {
  app.use(helmet());
  app.use(
    cors({
      origin: corsOrigins,
      credentials: true,
    })
  );
  app.use(hpp());
  app.use(mongoSanitize());
}