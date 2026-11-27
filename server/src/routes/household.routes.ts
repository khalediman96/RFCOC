import { Router } from "express";
import { householdController } from "../controllers/household.controller.js";
import { authenticate } from "../middlewares/authenticate.middleware.js";
import { requirePermissions } from "../middlewares/authorize.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { householdSearchSchema } from "../validations/rcoc.validation.js";

const router = Router();

router.get(
  "/search",
  authenticate,
  requirePermissions("RCOC.Read"),
  validate(householdSearchSchema, "query"),
  householdController.search
);

export default router;