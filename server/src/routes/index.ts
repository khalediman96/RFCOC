import { Router } from "express";
import authRoutes from "./auth.routes.js";
import householdRoutes from "./household.routes.js";
import rcocRoutes from "./rcoc.routes.js";
import baWorkflowRoutes from "./baWorkflow.routes.js";
import apWorkflowRoutes from "./apWorkflow.routes.js";
import cocRoutes from "./coc.routes.js";
import notificationRoutes from "./notification.routes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/households", householdRoutes);
router.use("/rcoc", rcocRoutes);
router.use("/rcoc", baWorkflowRoutes);
router.use("/rcoc", apWorkflowRoutes);
router.use("/coc", cocRoutes);
router.use("/notifications", notificationRoutes);

export default router;