import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import {
  uploadAvatar as multerAvatar,
  uploadResume as multerResume,
  uploadProjectImage as multerProjectImage, // ← ADD
  uploadProjectVideo as multerProjectVideo,
  uploadProductImage as multerProductImage, // ← ADD
  uploadProductVideo as multerProductVideo,
  uploadBlogImage as multerBlogImage,
} from "../lib/cloudinary";

import {
  uploadAvatar,
  uploadResume,
  viewResume,
  uploadProjectImage,
  deleteProjectImage,
  uploadProjectVideo,
  uploadProductImage, // ← ADD
  deleteProductImage, // ← ADD
  uploadProductVideo, // ← ADD
  uploadBlogImage,
  deleteBlogImage,
} from "../controllers/upload.controller";

const router = Router();

// All upload routes require admin auth
router.post(
  "/avatar",
  requireAuth,
  multerAvatar.single("avatar"),
  uploadAvatar,
);
router.post(
  "/resume",
  requireAuth,
  multerResume.single("resume"),
  uploadResume,
);

// ── Project media ──────────────────────────────────────────────
router.post(
  "/project-image",
  requireAuth,
  multerProjectImage.single("image"),
  uploadProjectImage,
);
router.delete("/project-image", requireAuth, deleteProjectImage);
router.post(
  "/project-video",
  requireAuth,
  multerProjectVideo.single("video"),
  uploadProjectVideo,
);

router.get("/resume/view", viewResume);

// ── Product media ──────────────────────────────────────────────
router.post(
  "/product-image",
  requireAuth,
  multerProductImage.single("image"),
  uploadProductImage,
);
router.delete("/product-image", requireAuth, deleteProductImage);
router.post(
  "/product-video",
  requireAuth,
  multerProductVideo.single("video"),
  uploadProductVideo,
);

router.post(
  "/blog-image",
  requireAuth,
  multerBlogImage.single("image"),
  uploadBlogImage,
);
router.delete("/blog-image", requireAuth, deleteBlogImage);

export default router;
