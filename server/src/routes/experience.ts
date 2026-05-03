// portfolio-backend/src/routes/experience.ts
import { Router } from "express";
import {
  getExperiences,
  getExperience,
  createExperience,
  updateExperience,
  deleteExperience,
  reorderExperiences,
} from "../controllers/experience.controller";
import { requireAuth } from "../middleware/auth";

const router = Router();

// Public
router.get("/", getExperiences);
router.get("/:id", getExperience);

// Protected (admin)
router.post("/", requireAuth, createExperience);
router.put("/reorder", requireAuth, reorderExperiences);
router.put("/:id", requireAuth, updateExperience);
router.delete("/:id", requireAuth, deleteExperience);

export default router;
