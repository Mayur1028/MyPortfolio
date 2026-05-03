// portfolio-backend/src/routes/profile.ts
import { Router } from "express";
import { getProfile, updateProfile } from "../controllers/profile.controller";
import { requireAuth } from "../middleware/auth";

const router = Router();

router.get("/", getProfile); // Public — no token needed
router.put("/", requireAuth, updateProfile); // Admin only

export default router;
