import { Router } from "express";
import { baWorkflowController } from "../controllers/baWorkflow.controller.js";
import { authenticate } from "../middlewares/authenticate.middleware.js";
import { requirePermissions, requireRoles } from "../middlewares/authorize.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { rcocIdParamSchema } from "../validations/rcoc.validation.js";
import {
  commentBodySchema,
  reassignSchema,
  reportingMatrixUpdateSchema,
} from "../validations/workflow.validation.js";

const router = Router();

router.post(
  "/:id/ba/approve",
  authenticate,
  requirePermissions("RCOC.Decide.BA"),
  validate(rcocIdParamSchema, "params"),
  baWorkflowController.approve
);
router.post(
  "/:id/ba/return",
  authenticate,
  requirePermissions("RCOC.Decide.BA"),
  validate(rcocIdParamSchema, "params"),
  validate(commentBodySchema),
  baWorkflowController.sendBack
);
router.post(
  "/:id/ba/reject",
  authenticate,
  requirePermissions("RCOC.Decide.BA"),
  validate(rcocIdParamSchema, "params"),
  validate(commentBodySchema),
  baWorkflowController.reject
);
router.post(
  "/:id/ba/reassign",
  authenticate,
  requirePermissions("RCOC.Reassign"),
  validate(rcocIdParamSchema, "params"),
  validate(reassignSchema),
  baWorkflowController.reassign
);

router.get(
  "/ba/reporting-matrix",
  authenticate,
  requireRoles("BA_DIRECTOR"),
  baWorkflowController.reportingMatrix
);
router.put(
  "/ba/reporting-matrix",
  authenticate,
  requireRoles("BA_DIRECTOR"),
  validate(reportingMatrixUpdateSchema),
  baWorkflowController.updateReportingMatrix
);

export default router;