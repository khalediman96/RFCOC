import morgan from "morgan";
import { v4 as uuidv4 } from "uuid";
import type { Express, Request, Response, NextFunction } from "express";
import { logger } from "../config/logger.js";

export function applyRequestLogging(app: Express): void {
  app.use((req: Request, _res: Response, next: NextFunction) => {
    req.requestId = uuidv4();
    next();
  });

  const stream = {
    write: (message: string) => logger.info(message.trim()),
  };

  morgan.token("id", (req) => (req as Request).requestId ?? "-");
  app.use(morgan(":id :method :url :status :response-time ms", { stream }));
}