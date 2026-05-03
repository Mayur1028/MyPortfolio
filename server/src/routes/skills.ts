// portfolio-backend/src/routes/skills.ts
import { Router } from "express";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  addSkill,
  updateSkill,
  deleteSkill,
  getUnassignedPool,
  addToPool,
  assignSkill,
  unassignSkill,
  getTechBadges,
} from "../controllers/skills.controller";
import { requireAuth } from "../middleware/auth";

const router = Router();

// ── Public ────────────────────────────────────────────────────────────────────
router.get("/", getCategories); // GET /api/skills          — all categories + skills
router.get("/badges", getTechBadges); // GET /api/skills/badges   — tech badge row
router.get("/pool", requireAuth, getUnassignedPool); // GET /api/skills/pool  — unassigned pool

// ── Categories (admin) ────────────────────────────────────────────────────────
router.post("/categories", requireAuth, createCategory); // POST   /api/skills/categories
router.put("/categories/:id", requireAuth, updateCategory); // PUT    /api/skills/categories/:id
router.delete("/categories/:id", requireAuth, deleteCategory); // DELETE /api/skills/categories/:id

// ── Skills (admin) ────────────────────────────────────────────────────────────
router.post("/categories/:categoryId/skills", requireAuth, addSkill); // POST /api/skills/categories/:id/skills
router.put("/:id", requireAuth, updateSkill); // PUT  /api/skills/:id
router.delete("/:id", requireAuth, deleteSkill); // DELETE /api/skills/:id

// ── Pool (admin) ──────────────────────────────────────────────────────────────
router.post("/pool", requireAuth, addToPool); // POST /api/skills/pool         — add raw skill
router.post("/assign", requireAuth, assignSkill); // POST /api/skills/assign        — pool → category
router.patch("/:id/unassign", requireAuth, unassignSkill); // PATCH /api/skills/:id/unassign — category → pool

export default router;
