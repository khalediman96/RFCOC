import { Router } from "express";
import { notificationController } from "../controllers/notification.controller.js";
import { authenticate } from "../middlewares/authenticate.middleware.js";

const router = Router();

router.get("/", authenticate, notificationController.list);
router.post("/:id/read", authenticate, notificationController.markRead);

export default router;