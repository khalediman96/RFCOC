import type { Request, Response } from "express";
import mongoose from "mongoose";
import { Notification } from "../models/Notification.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";

export const notificationController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Auth required");
    const items = await Notification.find({
      userId: new mongoose.Types.ObjectId(req.user.userId),
      ccEmailOnly: { $ne: true },
    })
      .sort({ createdAt: -1 })
      .limit(50);
    res.json({ success: true, data: items });
  }),

  markRead: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Auth required");
    await Notification.findOneAndUpdate(
      { _id: String(req.params.id), userId: req.user.userId },
      { readAt: new Date() }
    );
    res.json({ success: true });
  }),
};