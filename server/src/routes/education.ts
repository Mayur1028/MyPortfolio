// portfolio-backend/src/routes/education.ts
import { Router } from "express";
import {
  getEducation,
  createEducation,
  updateEducation,
  deleteEducation,
  reorderEducation,
  getCertifications,
  createCertification,
  updateCertification,
  deleteCertification,
} from "../controllers/education.controller";
import { requireAuth } from "../middleware/auth";

const router = Router();

// ── Education ─────────────────────────────────────────────────────────────────
router.get("/", getEducation); // Public
router.post("/", requireAuth, createEducation); // Admin
router.put("/reorder", requireAuth, reorderEducation); // Admin — must be before /:id
router.put("/:id", requireAuth, updateEducation); // Admin
router.delete("/:id", requireAuth, deleteEducation); // Admin

// ── Certifications ────────────────────────────────────────────────────────────
router.get("/certifications", getCertifications); // Public
router.post("/certifications", requireAuth, createCertification); // Admin
router.put("/certifications/:id", requireAuth, updateCertification); // Admin
router.delete("/certifications/:id", requireAuth, deleteCertification); // Admin

export default router;
