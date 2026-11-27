import type { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { apWorkflowService } from "../services/apWorkflow.service.js";
import { ApiError } from "../utils/ApiError.js";

export const apWorkflowController = {
  pick: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Auth required");
    const data = await apWorkflowService.pick(req, String(req.params.id), req.user);
    res.json({ success: true, data });
  }),

  release: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Auth required");
    const data = await apWorkflowService.release(req, String(req.params.id), req.user);
    res.json({ success: true, data });
  }),

  forceRelease: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Auth required");
    const data = await apWorkflowService.forceRelease(
      req,
      String(req.params.id),
      req.user,
      req.body.comment
    );
    res.json({ success: true, data });
  }),

  approve: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Auth required");
    const data = await apWorkflowService.approve(
      req,
      String(req.params.id),
      req.user,
      req.body.comment
    );
    res.json({ success: true, data });
  }),

  reject: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Auth required");
    const data = await apWorkflowService.reject(
      req,
      String(req.params.id),
      req.user,
      req.body.comment
    );
    res.json({ success: true, data });
  }),
};