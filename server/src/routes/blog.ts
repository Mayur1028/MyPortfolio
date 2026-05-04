// portfolio-backend/src/routes/blog.ts

import { Router } from "express";
import {
  getPosts,
  getPost,
  createPost,
  updatePost,
  deletePost,
  likePost,
} from "../controllers/blog.controller";
import { requireAuth } from "../middleware/auth";

const router = Router();

// ── Public ───────────────────────────────────────────────────────
router.get("/", getPosts); // GET /api/blog
router.get("/:slug", getPost); // GET /api/blog/:slug
router.patch("/:id/like", likePost); // PATCH /api/blog/:id/like

// ── Admin only ───────────────────────────────────────────────────
router.post("/", requireAuth, createPost); // POST /api/blog
router.put("/:id", requireAuth, updatePost); // PUT /api/blog/:id
router.delete("/:id", requireAuth, deletePost); // DELETE /api/blog/:id

export default router;
