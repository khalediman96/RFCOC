import { Router } from "express";
import { apWorkflowController } from "../controllers/apWorkflow.controller.js";
import { authenticate } from "../middlewares/authenticate.middleware.js";
import { requirePermissions } from "../middlewares/authorize.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { rcocIdParamSchema } from "../validations/rcoc.validation.js";
import { commentBodySchema, optionalCommentSchema } from "../validations/workflow.validation.js";

const router = Router();

router.post(
  "/:id/ap/pick",
  authenticate,
  requirePermissions("RCOC.Decide.AP"),
  validate(rcocIdParamSchema, "params"),
  apWorkflowController.pick
);
router.post(
  "/:id/ap/release",
  authenticate,
  requirePermissions("RCOC.Decide.AP"),
  validate(rcocIdParamSchema, "params"),
  apWorkflowController.release
);
router.post(
  "/:id/ap/force-release",
  authenticate,
  requirePermissions("RCOC.ForceRelease.AP"),
  validate(rcocIdParamSchema, "params"),
  validate(commentBodySchema),
  apWorkflowController.forceRelease
);
router.post(
  "/:id/ap/approve",
  authenticate,
  requirePermissions("RCOC.Decide.AP"),
  validate(rcocIdParamSchema, "params"),
  validate(optionalCommentSchema),
  apWorkflowController.approve
);
router.post(
  "/:id/ap/reject",
  authenticate,
  requirePermissions("RCOC.Decide.AP"),
  validate(rcocIdParamSchema, "params"),
  validate(commentBodySchema),
  apWorkflowController.reject
);

export default router;