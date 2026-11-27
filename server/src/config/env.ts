import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(4000),
  MONGO_URI: z.string().min(1),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_ACCESS_EXPIRES: z.string().default("15m"),
  JWT_REFRESH_EXPIRES: z.string().default("7d"),
  CORS_ORIGINS: z.string().default("http://localhost:3000"),
  SESSION_COOKIE_NAME: z.string().default("rcoc_session"),
  REFRESH_COOKIE_NAME: z.string().default("rcoc_refresh"),
  RATE_LIMIT_AUTH: z.coerce.number().default(20),
  RATE_LIMIT_UPLOAD: z.coerce.number().default(30),
  RATE_LIMIT_API: z.coerce.number().default(200),
});

export const env = envSchema.parse(process.env);
export const corsOrigins = env.CORS_ORIGINS.split(",").map((o) => o.trim());