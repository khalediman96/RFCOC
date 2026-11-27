import mongoose from "mongoose";
import { Notification } from "../models/Notification.model.js";
import { User } from "../models/User.model.js";
import { logger } from "../config/logger.js";

interface NotifyInput {
  code: string;
  userId?: string | null;
  recipientEmail?: string;
  ccEmailOnly?: boolean;
  title: string;
  body: string;
  rcocRequestId?: mongoose.Types.ObjectId;
}

export async function dispatchNotification(input: NotifyInput): Promise<void> {
  await Notification.create({
    code: input.code,
    userId: input.userId,
    recipientEmail: input.recipientEmail,
    ccEmailOnly: input.ccEmailOnly ?? false,
    title: input.title,
    body: input.body,
    rcocRequestId: input.rcocRequestId,
    emailLogged: true,
  });
  logger.info(`[email] ${input.code} -> ${input.recipientEmail ?? input.userId}`);
}

export async function notifyApGroup(
  code: string,
  title: string,
  body: string,
  rcocRequestId: mongoose.Types.ObjectId
): Promise<void> {
  const apHeads = await User.find({ role: "AP_SECTION_HEAD" });
  for (const head of apHeads) {
    await dispatchNotification({
      code,
      userId: head._id.toString(),
      recipientEmail: head.email,
      title,
      body,
      rcocRequestId,
    });
  }
}