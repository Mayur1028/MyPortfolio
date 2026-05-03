import { Router } from "express";
import {
  getProjects,
  getProject,
  getProjectCategories,
  createProject,
  updateProject,
  deleteProject,
  reorderProjects,
} from "../controllers/projects.controller";
import { requireAuth } from "../middleware/auth";

const router = Router();

// Public
router.get("/", getProjects);
router.get("/categories", getProjectCategories);
router.get("/:slug", getProject);

// Protected
router.post("/", requireAuth, createProject);
router.put("/reorder", requireAuth, reorderProjects);
router.put("/:id", requireAuth, updateProject);
router.delete("/:id", requireAuth, deleteProject);

export default router;
