// portfolio-backend/src/routes/products.ts
import { Router } from "express";
import {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/products.controller";
import { requireAuth } from "../middleware/auth";

const router = Router();

// Public
router.get("/", getProducts);
router.get("/:slug", getProduct);

// Protected (admin)
router.post("/", requireAuth, createProduct);
router.put("/:id", requireAuth, updateProduct);
router.delete("/:id", requireAuth, deleteProduct);

export default router;
