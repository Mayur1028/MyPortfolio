// portfolio-backend/src/controllers/education.controller.ts
import { Request, Response } from "express";
import prisma from "../lib/prisma";

// ── GET /api/education ────────────────────────────────────────────────────────
// Public — used by Education section on portfolio
export async function getEducation(_req: Request, res: Response) {
  try {
    const education = await prisma.education.findMany({
      orderBy: { order: "asc" },
    });
    res.json({ success: true, data: education });
  } catch (err) {
    console.error("[education/get]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ── POST /api/education ───────────────────────────────────────────────────────
// Protected — admin only
export async function createEducation(req: Request, res: Response) {
  try {
    const {
      degree,
      school,
      location,
      period,
      gpa,
      description,
      achievements,
      courses,
      order,
    } = req.body as {
      degree: string;
      school: string;
      location: string;
      period: string;
      gpa?: string;
      description: string;
      achievements?: string[];
      courses?: string[];
      order?: number;
    };

    if (!degree?.trim() || !school?.trim() || !period?.trim()) {
      res.status(400).json({
        success: false,
        error: "degree, school and period are required",
      });
      return;
    }

    // Auto-assign order if not provided
    const maxOrder = await prisma.education.aggregate({
      _max: { order: true },
    });
    const nextOrder = (maxOrder._max.order ?? -1) + 1;

    const edu = await prisma.education.create({
      data: {
        degree: degree.trim(),
        school: school.trim(),
        location: location?.trim() ?? "",
        period: period.trim(),
        gpa: gpa?.trim() || null,
        description: description?.trim() ?? "",
        achievements: achievements ?? [],
        courses: courses ?? [],
        order: order ?? nextOrder,
      },
    });

    res.status(201).json({ success: true, data: edu });
  } catch (err) {
    console.error("[education/create]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ── PUT /api/education/:id ────────────────────────────────────────────────────
// Protected — admin only
export async function updateEducation(req: Request, res: Response) {
  try {
    const idParam = req.params.id;
    const id = parseInt(Array.isArray(idParam) ? idParam[0] : idParam);
    const {
      degree,
      school,
      location,
      period,
      gpa,
      description,
      achievements,
      courses,
      order,
    } = req.body as Partial<{
      degree: string;
      school: string;
      location: string;
      period: string;
      gpa: string | null;
      description: string;
      achievements: string[];
      courses: string[];
      order: number;
    }>;

    const edu = await prisma.education.update({
      where: { id },
      data: {
        ...(degree !== undefined && { degree: degree.trim() }),
        ...(school !== undefined && { school: school.trim() }),
        ...(location !== undefined && { location: location.trim() }),
        ...(period !== undefined && { period: period.trim() }),
        ...(gpa !== undefined && { gpa: gpa?.trim() || null }),
        ...(description !== undefined && { description: description.trim() }),
        ...(achievements !== undefined && { achievements }),
        ...(courses !== undefined && { courses }),
        ...(order !== undefined && { order }),
      },
    });

    res.json({ success: true, data: edu });
  } catch (err) {
    console.error("[education/update]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ── DELETE /api/education/:id ─────────────────────────────────────────────────
// Protected — admin only
export async function deleteEducation(req: Request, res: Response) {
  try {
    const idParam = req.params.id;
    const id = parseInt(Array.isArray(idParam) ? idParam[0] : idParam);
    await prisma.education.delete({ where: { id } });
    res.json({ success: true, data: null });
  } catch (err) {
    console.error("[education/delete]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ── PUT /api/education/reorder ────────────────────────────────────────────────
// Protected — admin only — bulk update order values
export async function reorderEducation(req: Request, res: Response) {
  try {
    const { items } = req.body as { items: { id: number; order: number }[] };
    if (!Array.isArray(items)) {
      res.status(400).json({ success: false, error: "items array required" });
      return;
    }
    await Promise.all(
      items.map((item) =>
        prisma.education.update({
          where: { id: item.id },
          data: { order: item.order },
        }),
      ),
    );
    res.json({ success: true, data: null });
  } catch (err) {
    console.error("[education/reorder]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// CERTIFICATIONS
// ─────────────────────────────────────────────────────────────────────────────

export async function getCertifications(_req: Request, res: Response) {
  try {
    const certs = await prisma.certification.findMany({
      orderBy: { order: "asc" },
    });
    res.json({ success: true, data: certs });
  } catch (err) {
    console.error("[certifications/get]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

export async function createCertification(req: Request, res: Response) {
  try {
    const { name, issuer, year, credentialId, url, order } = req.body as {
      name: string;
      issuer: string;
      year: number;
      credentialId: string;
      url?: string;
      order?: number;
    };

    if (!name?.trim() || !issuer?.trim() || !credentialId?.trim()) {
      res.status(400).json({
        success: false,
        error: "name, issuer and credentialId are required",
      });
      return;
    }

    const maxOrder = await prisma.certification.aggregate({
      _max: { order: true },
    });
    const nextOrder = (maxOrder._max.order ?? -1) + 1;

    const cert = await prisma.certification.create({
      data: {
        name: name.trim(),
        issuer: issuer.trim(),
        year: Number(year),
        credentialId: credentialId.trim(),
        url: url?.trim() || null,
        order: order ?? nextOrder,
      },
    });

    res.status(201).json({ success: true, data: cert });
  } catch (err) {
    console.error("[certifications/create]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

export async function updateCertification(req: Request, res: Response) {
  try {
    const idParam = req.params.id;
    const id = parseInt(Array.isArray(idParam) ? idParam[0] : idParam);
    const { name, issuer, year, credentialId, url, order } =
      req.body as Partial<{
        name: string;
        issuer: string;
        year: number;
        credentialId: string;
        url: string | null;
        order: number;
      }>;

    const cert = await prisma.certification.update({
      where: { id },
      data: {
        ...(name !== undefined && { name: name.trim() }),
        ...(issuer !== undefined && { issuer: issuer.trim() }),
        ...(year !== undefined && { year: Number(year) }),
        ...(credentialId !== undefined && {
          credentialId: credentialId.trim(),
        }),
        ...(url !== undefined && { url: url?.trim() || null }),
        ...(order !== undefined && { order }),
      },
    });

    res.json({ success: true, data: cert });
  } catch (err) {
    console.error("[certifications/update]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

export async function deleteCertification(req: Request, res: Response) {
  try {
    const idParam = req.params.id;
    const id = parseInt(Array.isArray(idParam) ? idParam[0] : idParam);
    await prisma.certification.delete({ where: { id } });
    res.json({ success: true, data: null });
  } catch (err) {
    console.error("[certifications/delete]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}
