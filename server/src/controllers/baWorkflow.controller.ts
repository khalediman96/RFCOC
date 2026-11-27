import type { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { baWorkflowService } from "../services/baWorkflow.service.js";
import { ApiError } from "../utils/ApiError.js";

export const baWorkflowController = {
  approve: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Auth required");
    const data = await baWorkflowService.approve(req, String(req.params.id), req.user);
    res.json({ success: true, data });
  }),

  sendBack: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Auth required");
    const data = await baWorkflowService.sendBack(
      req,
      String(req.params.id),
      req.user,
      req.body.comment
    );
    res.json({ success: true, data });
  }),

  reject: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Auth required");
    const data = await baWorkflowService.reject(
      req,
      String(req.params.id),
      req.user,
      req.body.comment
    );
    res.json({ success: true, data });
  }),

  reassign: asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw new ApiError(401, "Auth required");
    const data = await baWorkflowService.reassign(
      req,
      String(req.params.id),
      req.user,
      req.body.newSectionHeadId,
      req.body.comment
    );
    res.json({ success: true, data });
  }),

  reportingMatrix: asyncHandler(async (_req: Request, res: Response) => {
    const data = await baWorkflowService.getReportingMatrix();
    res.json({ success: true, data });
  }),

  updateReportingMatrix: asyncHandler(async (req: Request, res: Response) => {
    const data = await baWorkflowService.updateReportingMatrix(req.body.assignments);
    res.json({ success: true, data });
  }),
};