// portfolio-backend/src/controllers/experience.controller.ts
import { Request, Response } from "express";
import prisma from "../lib/prisma";

// ── GET all ───────────────────────────────────────────────────────────────────
export async function getExperiences(req: Request, res: Response) {
  try {
    const experiences = await prisma.experience.findMany({
      orderBy: { order: "asc" },
    });
    res.json({ success: true, data: experiences });
  } catch (err) {
    console.error("[experience/getAll]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ── GET single ────────────────────────────────────────────────────────────────
export async function getExperience(req: Request, res: Response) {
  try {
        const idParam = req.params.id;
        const id = parseInt(Array.isArray(idParam) ? idParam[0] : idParam);
    const exp = await prisma.experience.findUnique({ where: { id } });
    if (!exp) {
      res.status(404).json({ success: false, error: "Not found" });
      return;
    }
    res.json({ success: true, data: exp });
  } catch (err) {
    console.error("[experience/getOne]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ── CREATE ────────────────────────────────────────────────────────────────────
export async function createExperience(req: Request, res: Response) {
  try {
    const {
      title,
      company,
      location,
      period,
      type,
      description,
      achievements = [],
      technologies = [],
      link,
      order,
    } = req.body as {
      title: string;
      company: string;
      location: string;
      period: string;
      type: string;
      description: string;
      achievements?: string[];
      technologies?: string[];
      link?: string;
      order?: number;
    };

    // Basic validation
    if (!title?.trim() || !company?.trim() || !period?.trim()) {
      res.status(400).json({
        success: false,
        error: "title, company, and period are required",
      });
      return;
    }

    // Auto-assign order if not provided
    let nextOrder = order;
    if (nextOrder === undefined) {
      const max = await prisma.experience.aggregate({ _max: { order: true } });
      nextOrder = (max._max.order ?? -1) + 1;
    }

    const exp = await prisma.experience.create({
      data: {
        title: title.trim(),
        company: company.trim(),
        location: (location ?? "").trim(),
        period: period.trim(),
        type: (type ?? "Full-time").trim(),
        description: (description ?? "").trim(),
        achievements: Array.isArray(achievements)
          ? achievements.filter(Boolean)
          : [],
        technologies: Array.isArray(technologies)
          ? technologies.filter(Boolean)
          : [],
        link: link?.trim() || null,
        order: nextOrder,
      },
    });

    res.status(201).json({ success: true, data: exp });
  } catch (err) {
    console.error("[experience/create]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ── UPDATE ────────────────────────────────────────────────────────────────────
export async function updateExperience(req: Request, res: Response) {
  try {
    const idParam = req.params.id;
    const id = parseInt(Array.isArray(idParam) ? idParam[0] : idParam);
    const {
      title,
      company,
      location,
      period,
      type,
      description,
      achievements,
      technologies,
      link,
      order,
    } = req.body as Partial<{
      title: string;
      company: string;
      location: string;
      period: string;
      type: string;
      description: string;
      achievements: string[];
      technologies: string[];
      link: string | null;
      order: number;
    }>;

    const exp = await prisma.experience.update({
      where: { id },
      data: {
        ...(title !== undefined && { title: title.trim() }),
        ...(company !== undefined && { company: company.trim() }),
        ...(location !== undefined && { location: location.trim() }),
        ...(period !== undefined && { period: period.trim() }),
        ...(type !== undefined && { type: type.trim() }),
        ...(description !== undefined && { description: description.trim() }),
        ...(achievements !== undefined && {
          achievements: achievements.filter(Boolean),
        }),
        ...(technologies !== undefined && {
          technologies: technologies.filter(Boolean),
        }),
        ...(link !== undefined && { link: link?.trim() || null }),
        ...(order !== undefined && { order }),
      },
    });

    res.json({ success: true, data: exp });
  } catch (err) {
    console.error("[experience/update]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ── DELETE ────────────────────────────────────────────────────────────────────
export async function deleteExperience(req: Request, res: Response) {
  try {
    const idParam = req.params.id;
    const id = parseInt(Array.isArray(idParam) ? idParam[0] : idParam);
    await prisma.experience.delete({ where: { id } });
    res.json({ success: true, data: null });
  } catch (err) {
    console.error("[experience/delete]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ── REORDER ───────────────────────────────────────────────────────────────────
// Body: { ids: number[] }  — full ordered list of experience ids
export async function reorderExperiences(req: Request, res: Response) {
  try {
    const { ids } = req.body as { ids: number[] };
    if (!Array.isArray(ids)) {
      res.status(400).json({ success: false, error: "ids array required" });
      return;
    }

    await prisma.$transaction(
      ids.map((id, index) =>
        prisma.experience.update({ where: { id }, data: { order: index } }),
      ),
    );

    res.json({ success: true, data: null });
  } catch (err) {
    console.error("[experience/reorder]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}
