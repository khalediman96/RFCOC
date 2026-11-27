import { Router } from "express";
import { cocController } from "../controllers/coc.controller.js";
import { authenticate } from "../middlewares/authenticate.middleware.js";
import { requirePermissions } from "../middlewares/authorize.middleware.js";

const router = Router();

router.get(
  "/:cocNumber",
  authenticate,
  requirePermissions("RCOC.Read"),
  cocController.getByNumber
);

export default router;
