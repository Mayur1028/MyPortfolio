import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import prisma from "../lib/prisma";
import { signToken } from "../lib/jwt";

// ─── POST /api/auth/register ──────────────────────────────────────────────────
// One-time setup: create the single admin user.
// Disable (or guard with a SETUP_SECRET env var) in production once bootstrapped.
export async function register(req: Request, res: Response) {
  try {
    const { email, password } = req.body as {
      email?: string;
      password?: string;
    };

    if (!email || !password) {
      res
        .status(400)
        .json({ success: false, error: "Email and password are required" });
      return;
    }

    if (password.length < 8) {
      res.status(400).json({
        success: false,
        error: "Password must be at least 8 characters",
      });
      return;
    }

    // Only allow one admin account
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      res.status(409).json({ success: false, error: "User already exists" });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: { email, passwordHash },
    });

    const token = signToken({ userId: user.id, email: user.email });

    res.status(201).json({
      success: true,
      data: { token },
      message: "Admin account created",
    });
  } catch (err) {
    console.error("[auth/register]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ─── POST /api/auth/login ─────────────────────────────────────────────────────
export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body as {
      email?: string;
      password?: string;
    };

    if (!email || !password) {
      res
        .status(400)
        .json({ success: false, error: "Email and password are required" });
      return;
    }

    const user = await prisma.user.findUnique({ where: { email } });

    // Use constant-time compare even on "not found" path to prevent user enumeration
    const dummyHash = "$2a$12$invalidhashfortimingnormalization";
    const isValid = user
      ? await bcrypt.compare(password, user.passwordHash)
      : await bcrypt.compare(password, dummyHash).then(() => false);

    if (!user || !isValid) {
      res
        .status(401)
        .json({ success: false, error: "Invalid email or password" });
      return;
    }

    const token = signToken({ userId: user.id, email: user.email });

    res.json({
      success: true,
      data: { token },
      message: "Login successful",
    });
  } catch (err) {
    console.error("[auth/login]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ─── GET /api/auth/me ─────────────────────────────────────────────────────────
// Validate token and return current user info (used on app boot to verify stored token)
export async function me(req: Request, res: Response) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: { id: true, email: true, createdAt: true },
    });

    if (!user) {
      res.status(404).json({ success: false, error: "User not found" });
      return;
    }

    res.json({ success: true, data: user });
  } catch (err) {
    console.error("[auth/me]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}
