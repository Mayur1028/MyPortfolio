import { Router } from "express";
import { register, login, me } from "../controllers/auth";
import { requireAuth } from "../middleware/auth";

const router = Router();

// Public — no JWT needed
router.post("/register", register); // one-time admin bootstrap
router.post("/login", login); // returns JWT token

// Protected — must send  Authorization: Bearer <token>
router.get("/me", requireAuth, me); // verify token + get current user

export default router;
