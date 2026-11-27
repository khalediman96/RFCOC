import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import { ApiError } from "../utils/ApiError.js";
import { logger } from "../config/logger.js";

export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  logger.error(req.requestId, err);

  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      details: err.details,
      requestId: req.requestId,
    });
  }

  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      details: err.flatten(),
      requestId: req.requestId,
    });
  }

  if (err instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({
      success: false,
      message: err.message,
      requestId: req.requestId,
    });
  }

  if (err instanceof mongoose.Error.VersionError) {
    return res.status(409).json({
      success: false,
      message: "Concurrent update conflict",
      requestId: req.requestId,
    });
  }

  if (
    err &&
    typeof err === "object" &&
    "code" in err &&
    (err as { code: number }).code === 11000
  ) {
    return res.status(409).json({
      success: false,
      message: "Duplicate key — try again or re-run seed to sync request numbers",
      requestId: req.requestId,
    });
  }

  if (err instanceof jwt.JsonWebTokenError) {
    return res.status(401).json({
      success: false,
      message: "Invalid token",
      requestId: req.requestId,
    });
  }

  return res.status(500).json({
    success: false,
    message: "Internal server error",
    requestId: req.requestId,
  });
};