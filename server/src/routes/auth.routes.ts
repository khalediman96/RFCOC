import { Router } from "express";
import { authController } from "../controllers/auth.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { gatewayLoginSchema } from "../validations/auth.validation.js";
import { authLimiter } from "../middlewares/rateLimiter.middleware.js";
import { authenticate } from "../middlewares/authenticate.middleware.js";

const router = Router();

router.get("/personas", authController.personas);
router.post("/gateway", authLimiter, validate(gatewayLoginSchema), authController.gatewayLogin);
router.post("/refresh", authLimiter, authController.refresh);
router.post("/logout", authController.logout);
router.get("/me", authenticate, authController.me);

export default router;