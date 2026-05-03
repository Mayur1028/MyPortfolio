// portfolio-backend/src/controllers/projects.controller.ts
import { Request, Response } from "express";
import prisma from "../lib/prisma";

// ── GET all (public — only published, ordered) ────────────────────────────────
export async function getProjects(req: Request, res: Response) {
  try {
    const { category, featured } = req.query;
    const projects = await prisma.project.findMany({
      where: {
        ...(category ? { category: category as string } : {}),
        ...(featured === "true" ? { featured: true } : {}),
      },
      orderBy: [{ featured: "desc" }, { order: "asc" }],
    });

    // ✅ Normalize arrays on every project in the list too
    res.json({
      success: true,
      data: projects.map((p) => ({
        ...p,
        tech: p.tech ?? [],
        tags: p.tags ?? [],
      })),
    });
  } catch (err) {
    console.error("[projects/getAll]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}
// ── GET single by slug ────────────────────────────────────────────────────────
export async function getProject(req: Request, res: Response) {
  try {
    const slugParam = req.params.slug;
    const slug = Array.isArray(slugParam) ? slugParam[0] : slugParam;

    const project = await prisma.project.findUnique({
      where: { slug },
    });

    if (!project) {
      res.status(404).json({ success: false, error: "Project not found" });
      return;
    }

    // ✅ tech and tags must be INSIDE data, not siblings of it
    res.json({
      success: true,
      data: {
        ...project,
        tech: project.tech ?? [],
        tags: project.tags ?? [],
      },
    });
  } catch (err) {
    console.error("[projects/getOne]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ── GET distinct categories ───────────────────────────────────────────────────
export async function getProjectCategories(req: Request, res: Response) {
  try {
    const rows = await prisma.project.findMany({
      select: { category: true },
      distinct: ["category"],
      orderBy: { category: "asc" },
    });
    res.json({ success: true, data: rows.map((r) => r.category) });
  } catch (err) {
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ── CREATE ────────────────────────────────────────────────────────────────────
export async function createProject(req: Request, res: Response) {
  try {
    const {
      slug,
      title,
      description,
      longDescription,
      imageUrl,
      category,
      tags = [],
      tech = [],
      liveUrl,
      githubUrl,
      stars = 0,
      forks = 0,
      featured = false,
      order,
    } = req.body;

    if (!slug?.trim() || !title?.trim() || !category?.trim()) {
      res.status(400).json({
        success: false,
        error: "slug, title, and category are required",
      });
      return;
    }

    let nextOrder = order;
    if (nextOrder === undefined) {
      const max = await prisma.project.aggregate({ _max: { order: true } });
      nextOrder = (max._max.order ?? -1) + 1;
    }

    const project = await prisma.project.create({
      data: {
        slug: slug.trim(),
        title: title.trim(),
        description: (description ?? "").trim(),
        longDescription: longDescription?.trim() || null,
        imageUrl: imageUrl?.trim() || null,
        category: category.trim(),
        tags: Array.isArray(tags) ? tags.filter(Boolean) : [],
        tech: Array.isArray(tech) ? tech.filter(Boolean) : [],
        liveUrl: liveUrl?.trim() || null,
        githubUrl: githubUrl?.trim() || null,
        stars: Number(stars) || 0,
        forks: Number(forks) || 0,
        featured: Boolean(featured),
        order: nextOrder,
      },
    });

    res.status(201).json({ success: true, data: project });
  } catch (err: any) {
    if (err.code === "P2002") {
      res.status(409).json({ success: false, error: "Slug already exists" });
      return;
    }
    console.error("[projects/create]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ── UPDATE ────────────────────────────────────────────────────────────────────
export async function updateProject(req: Request, res: Response) {
  try {
    const idParam = req.params.id;
    const id = parseInt(Array.isArray(idParam) ? idParam[0] : idParam);
    const {
      slug,
      title,
      description,
      longDescription,
      imageUrl,
      category,
      tags,
      tech,
      liveUrl,
      githubUrl,
      stars,
      forks,
      featured,
      order,
    } = req.body;

    const project = await prisma.project.update({
      where: { id },
      data: {
        ...(slug !== undefined && { slug: slug.trim() }),
        ...(title !== undefined && { title: title.trim() }),
        ...(description !== undefined && { description: description.trim() }),
        ...(longDescription !== undefined && {
          longDescription: longDescription?.trim() || null,
        }),
        ...(imageUrl !== undefined && { imageUrl: imageUrl?.trim() || null }),
        ...(category !== undefined && { category: category.trim() }),
        ...(tags !== undefined && { tags: tags.filter(Boolean) }),
        ...(tech !== undefined && { tech: tech.filter(Boolean) }),
        ...(liveUrl !== undefined && { liveUrl: liveUrl?.trim() || null }),
        ...(githubUrl !== undefined && {
          githubUrl: githubUrl?.trim() || null,
        }),
        ...(stars !== undefined && { stars: Number(stars) }),
        ...(forks !== undefined && { forks: Number(forks) }),
        ...(featured !== undefined && { featured: Boolean(featured) }),
        ...(order !== undefined && { order: Number(order) }),
      },
    });

    res.json({ success: true, data: project });
  } catch (err: any) {
    if (err.code === "P2002") {
      res.status(409).json({ success: false, error: "Slug already exists" });
      return;
    }
    console.error("[projects/update]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ── DELETE ────────────────────────────────────────────────────────────────────
export async function deleteProject(req: Request, res: Response) {
  try {
    const idParam = req.params.id;
    const id = parseInt(Array.isArray(idParam) ? idParam[0] : idParam);
    await prisma.project.delete({ where: { id } });
    res.json({ success: true, data: null });
  } catch (err) {
    console.error("[projects/delete]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ── REORDER ───────────────────────────────────────────────────────────────────
export async function reorderProjects(req: Request, res: Response) {
  try {
    const { ids } = req.body as { ids: number[] };
    if (!Array.isArray(ids)) {
      res.status(400).json({ success: false, error: "ids array required" });
      return;
    }
    await prisma.$transaction(
      ids.map((id, index) =>
        prisma.project.update({ where: { id }, data: { order: index } }),
      ),
    );
    res.json({ success: true, data: null });
  } catch (err) {
    console.error("[projects/reorder]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}
