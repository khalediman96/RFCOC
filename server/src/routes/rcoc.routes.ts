import { Router } from "express";
import { rcocController } from "../controllers/rcoc.controller.js";
import { authenticate } from "../middlewares/authenticate.middleware.js";
import { requirePermissions } from "../middlewares/authorize.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  createRcocSchema,
  rcocIdParamSchema,
  rcocListQuerySchema,
  updateDraftSchema,
} from "../validations/rcoc.validation.js";
import { upload } from "../middlewares/upload.middleware.js";
import { uploadLimiter } from "../middlewares/rateLimiter.middleware.js";

const router = Router();

router.get(
  "/",
  authenticate,
  requirePermissions("RCOC.Read"),
  validate(rcocListQuerySchema, "query"),
  rcocController.list
);
router.get(
  "/:id",
  authenticate,
  requirePermissions("RCOC.Read"),
  validate(rcocIdParamSchema, "params"),
  rcocController.getById
);
router.post(
  "/",
  authenticate,
  requirePermissions("RCOC.Create"),
  validate(createRcocSchema),
  rcocController.create
);
router.patch(
  "/:id",
  authenticate,
  requirePermissions("RCOC.Create"),
  validate(rcocIdParamSchema, "params"),
  validate(updateDraftSchema),
  rcocController.updateDraft
);
router.delete(
  "/:id",
  authenticate,
  requirePermissions("RCOC.Create"),
  validate(rcocIdParamSchema, "params"),
  rcocController.cancelDraft
);
router.post(
  "/:id/submit",
  authenticate,
  requirePermissions("RCOC.Create"),
  validate(rcocIdParamSchema, "params"),
  rcocController.submit
);
router.post(
  "/:id/resubmit",
  authenticate,
  requirePermissions("RCOC.Create"),
  validate(rcocIdParamSchema, "params"),
  rcocController.resubmit
);
router.post(
  "/:id/attachments",
  authenticate,
  requirePermissions("RCOC.Create"),
  uploadLimiter,
  upload.array("files", 10),
  (req, res) => {
    const files = (req.files as Express.Multer.File[] | undefined)?.map((f) => ({
      filename: f.filename,
      originalName: f.originalname,
      mimeType: f.mimetype,
      size: f.size,
      path: f.path,
    }));
    res.json({ success: true, data: files ?? [] });
  }
);

export default router;