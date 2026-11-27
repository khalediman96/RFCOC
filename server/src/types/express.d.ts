import type { AuthUserPayload } from "./domain.types.js";

declare global {
  namespace Express {
    interface Request {
      user?: AuthUserPayload;
      requestId?: string;
    }
  }
}

export {};