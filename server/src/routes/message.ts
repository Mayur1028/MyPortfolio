import { Router } from "express";
import {
  createMessage,
  getMessages,
  markAsRead,
  replyMessage,
  deleteMessage,
} from "../controllers/message.controller";
import { requireAuth } from "../middleware/auth";

const router = Router();

// Public
router.post("/", createMessage);

// Admin
router.get("/", requireAuth, getMessages);
router.patch("/:id/read", requireAuth, markAsRead);
router.post("/:id/reply", requireAuth, replyMessage);
router.delete("/:id", requireAuth, deleteMessage);

export default router;
