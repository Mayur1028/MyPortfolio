// portfolio-backend/src/controllers/skills.controller.ts
import { Request, Response } from "express";
import prisma from "../lib/prisma";

// ── Color palette ─────────────────────────────────────────────────────────────
// 8 distinct keys — backend cycles through them so each category gets a unique one
const COLOR_KEYS = [
  "indigo",
  "cyan",
  "emerald",
  "orange",
  "rose",
  "violet",
  "amber",
  "teal",
] as const;

async function nextColorKey(): Promise<string> {
  const existing = await prisma.skillCategory.findMany({
    select: { colorKey: true },
    orderBy: { id: "asc" },
  });
  const used = existing.map((c) => c.colorKey);
  // Find first key not yet in use; fall back to round-robin if all taken
  const free = COLOR_KEYS.find((k) => !used.includes(k));
  if (free) return free;
  // All used — cycle by count
  return COLOR_KEYS[existing.length % COLOR_KEYS.length];
}

// ── Categories ────────────────────────────────────────────────────────────────

export async function getCategories(_req: Request, res: Response) {
  try {
    const categories = await prisma.skillCategory.findMany({
      orderBy: { order: "asc" },
      include: { skills: { orderBy: { order: "asc" } } },
    });
    res.json({ success: true, data: categories });
  } catch (err) {
    console.error("[skills/getCategories]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

export async function createCategory(req: Request, res: Response) {
  try {
    const { title, icon, order } = req.body as {
      title: string;
      icon?: string;
      order?: number;
    };

    if (!title?.trim()) {
      res.status(400).json({ success: false, error: "title is required" });
      return;
    }

    const colorKey = await nextColorKey();
    const maxOrder = await prisma.skillCategory.aggregate({
      _max: { order: true },
    });
    const nextOrder = (maxOrder._max.order ?? -1) + 1;

    const category = await prisma.skillCategory.create({
      data: {
        title: title.trim(),
        icon: (icon ?? "Code").trim(),
        colorKey,
        order: order ?? nextOrder,
      },
      include: { skills: true },
    });

    res.status(201).json({ success: true, data: category });
  } catch (err) {
    console.error("[skills/createCategory]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

export async function updateCategory(req: Request, res: Response) {
  try {
    const idParam = req.params.id;
    const id = parseInt(Array.isArray(idParam) ? idParam[0] : idParam);
    const { title, icon, order } = req.body as {
      title?: string;
      icon?: string;
      order?: number;
    };

    const category = await prisma.skillCategory.update({
      where: { id },
      data: {
        ...(title !== undefined && { title: title.trim() }),
        ...(icon !== undefined && { icon: icon.trim() }),
        ...(order !== undefined && { order }),
      },
      include: { skills: { orderBy: { order: "asc" } } },
    });

    res.json({ success: true, data: category });
  } catch (err) {
    console.error("[skills/updateCategory]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

export async function deleteCategory(req: Request, res: Response) {
  try {
    const idParam = req.params.id;
    const id = parseInt(Array.isArray(idParam) ? idParam[0] : idParam);
    // Cascade deletes skills too (onDelete: Cascade in schema)
    await prisma.skillCategory.delete({ where: { id } });
    res.json({ success: true, data: null });
  } catch (err) {
    console.error("[skills/deleteCategory]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ── Skills ────────────────────────────────────────────────────────────────────

export async function addSkill(req: Request, res: Response) {
  try {
    const raw = req.params.categoryId;
    const categoryId = parseInt(Array.isArray(raw) ? raw[0] : raw);
    const { name, level, order } = req.body as {
      name: string;
      level?: number;
      order?: number;
    };

    if (!name?.trim()) {
      res.status(400).json({ success: false, error: "name is required" });
      return;
    }

    const lvl = Math.min(100, Math.max(0, level ?? 80));
    const maxOrder = await prisma.skill.aggregate({
      where: { categoryId },
      _max: { order: true },
    });
    const nextOrder = (maxOrder._max.order ?? -1) + 1;

    const skill = await prisma.skill.create({
      data: {
        categoryId,
        name: name.trim(),
        level: lvl,
        order: order ?? nextOrder,
      },
    });

    res.status(201).json({ success: true, data: skill });
  } catch (err) {
    console.error("[skills/addSkill]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

export async function updateSkill(req: Request, res: Response) {
  try {
    const idParam = req.params.id;
    const id = parseInt(Array.isArray(idParam) ? idParam[0] : idParam);
    const { name, level, order, categoryId } = req.body as {
      name?: string;
      level?: number;
      order?: number;
      categoryId?: number;
    };

    const skill = await prisma.skill.update({
      where: { id },
      data: {
        ...(name !== undefined && { name: name.trim() }),
        ...(level !== undefined && {
          level: Math.min(100, Math.max(0, level)),
        }),
        ...(order !== undefined && { order }),
        ...(categoryId !== undefined && { categoryId }),
      },
    });

    res.json({ success: true, data: skill });
  } catch (err) {
    console.error("[skills/updateSkill]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

export async function deleteSkill(_req: Request, res: Response) {
  try {
    const idParam = _req.params.id;
    const id = parseInt(Array.isArray(idParam) ? idParam[0] : idParam);
    await prisma.skill.delete({ where: { id } });
    res.json({ success: true, data: null });
  } catch (err) {
    console.error("[skills/deleteSkill]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ── Unassigned Skills Pool ────────────────────────────────────────────────────
// Skills with no category — stored with categoryId = -1 trick isn't possible.
// Instead we use a dedicated "unassigned" singleton category with title="__pool__".
// The frontend filters it out of the display.

export async function getUnassignedPool(_req: Request, res: Response) {
  try {
    const pool = await getOrCreatePool();
    const skills = await prisma.skill.findMany({
      where: { categoryId: pool.id },
      orderBy: { order: "asc" },
    });
    res.json({ success: true, data: skills });
  } catch (err) {
    console.error("[skills/getPool]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

export async function addToPool(req: Request, res: Response) {
  try {
    const { name } = req.body as { name: string };
    if (!name?.trim()) {
      res.status(400).json({ success: false, error: "name is required" });
      return;
    }
    const pool = await getOrCreatePool();
    const maxOrder = await prisma.skill.aggregate({
      where: { categoryId: pool.id },
      _max: { order: true },
    });
    const skill = await prisma.skill.create({
      data: {
        categoryId: pool.id,
        name: name.trim(),
        level: 80,
        order: (maxOrder._max.order ?? -1) + 1,
      },
    });
    res.status(201).json({ success: true, data: skill });
  } catch (err) {
    console.error("[skills/addToPool]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// Move skill from pool → category (sets level at same time)
export async function assignSkill(req: Request, res: Response) {
  try {
    const { skillId, categoryId, level } = req.body as {
      skillId: number;
      categoryId: number;
      level: number;
    };

    const maxOrder = await prisma.skill.aggregate({
      where: { categoryId },
      _max: { order: true },
    });

    const skill = await prisma.skill.update({
      where: { id: skillId },
      data: {
        categoryId,
        level: Math.min(100, Math.max(0, level)),
        order: (maxOrder._max.order ?? -1) + 1,
      },
    });
    res.json({ success: true, data: skill });
  } catch (err) {
    console.error("[skills/assignSkill]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// Move skill back to pool
export async function unassignSkill(req: Request, res: Response) {
  try {
    const idParam = req.params.id;
    const id = parseInt(Array.isArray(idParam) ? idParam[0] : idParam);
    const pool = await getOrCreatePool();
    const skill = await prisma.skill.update({
      where: { id },
      data: { categoryId: pool.id, level: 80, order: 999 },
    });
    res.json({ success: true, data: skill });
  } catch (err) {
    console.error("[skills/unassignSkill]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ── Tech Badges ───────────────────────────────────────────────────────────────

export async function getTechBadges(_req: Request, res: Response) {
  try {
    const badges = await prisma.techBadge.findMany({
      orderBy: { order: "asc" },
    });
    res.json({ success: true, data: badges });
  } catch (err) {
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ── Helpers ───────────────────────────────────────────────────────────────────

async function getOrCreatePool() {
  let pool = await prisma.skillCategory.findFirst({
    where: { title: "__pool__" },
  });
  if (!pool) {
    pool = await prisma.skillCategory.create({
      data: { title: "__pool__", icon: "Box", colorKey: "indigo", order: 9999 },
    });
  }
  return pool;
}
