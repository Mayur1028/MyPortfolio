// portfolio-backend/src/controllers/products.controller.ts
// FULL FILE — replace your existing products.controller.ts

import { Request, Response } from "express";
import prisma from "../lib/prisma";

// ─── helpers ─────────────────────────────────────────────────────────────────

function parseStringArray(val: unknown): string[] {
  if (Array.isArray(val)) return (val as unknown[]).map(String).filter(Boolean);
  if (typeof val === "string") {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) return parsed.map(String).filter(Boolean);
    } catch {
      // treat as comma-separated
      return val
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  return [];
}

function coerceProduct(body: Record<string, unknown>) {
  return {
    ...(body.slug !== undefined && { slug: String(body.slug).trim() }),
    ...(body.title !== undefined && { title: String(body.title).trim() }),
    ...(body.shortDescription !== undefined && {
      shortDescription: String(body.shortDescription).slice(0, 300).trim(),
    }),
    ...(body.longDescription !== undefined && {
      longDescription: String(body.longDescription).slice(0, 2000).trim(),
    }),
    ...(body.category !== undefined && {
      category: String(body.category).trim(),
    }),
    ...(body.price !== undefined && { price: Number(body.price) }),
    ...(body.originalPrice !== undefined && {
      originalPrice: Number(body.originalPrice),
    }),
    ...(body.badge !== undefined && {
      badge: body.badge ? String(body.badge).trim() : null,
    }),
    ...(body.features !== undefined && {
      features: parseStringArray(body.features),
    }),
    ...(body.techStack !== undefined && {
      techStack: parseStringArray(body.techStack),
    }),
    ...(body.previewImages !== undefined && {
      previewImages: parseStringArray(body.previewImages).slice(0, 6),
    }),
    ...(body.demoUrl !== undefined && {
      demoUrl: body.demoUrl ? String(body.demoUrl).trim() : null,
    }),
    ...(body.docsUrl !== undefined && {
      docsUrl: body.docsUrl ? String(body.docsUrl).trim() : null,
    }),
    ...(body.version !== undefined && {
      version: body.version ? String(body.version).trim() : null,
    }),
    ...(body.lastUpdated !== undefined && {
      lastUpdated: body.lastUpdated ? new Date(String(body.lastUpdated)) : null,
    }),
    ...(body.requirements !== undefined && {
      requirements: parseStringArray(body.requirements),
    }),
    ...(body.supportedPlatforms !== undefined && {
      supportedPlatforms: parseStringArray(body.supportedPlatforms),
    }),
    ...(body.licenseType !== undefined && {
      licenseType: String(body.licenseType).trim(),
    }),
    ...(body.rating !== undefined && { rating: Number(body.rating) }),
    ...(body.reviews !== undefined && { reviews: Number(body.reviews) }),
    ...(body.sales !== undefined && { sales: Number(body.sales) }),
    ...(body.popular !== undefined && {
      popular: body.popular === true || body.popular === "true",
    }),
  };
}

function normalizeArray(val: unknown): string[] {
  if (Array.isArray(val)) return val.map(String).filter(Boolean);

  if (typeof val === "string") {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) return parsed.map(String).filter(Boolean);
    } catch {
      return val
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }

  return [];
}

function safeProduct(p: Record<string, unknown>) {
  return {
    ...p,
    features: normalizeArray(p.features),
    techStack: normalizeArray(p.techStack),
    previewImages: normalizeArray(p.previewImages),
    requirements: normalizeArray(p.requirements),
    supportedPlatforms: normalizeArray(p.supportedPlatforms),
    shortDescription: p.shortDescription ?? "",
    longDescription: p.longDescription ?? "",
    licenseType: p.licenseType ?? "Commercial",
  };
}

// ─── GET all (public) ─────────────────────────────────────────────────────────
export async function getProducts(req: Request, res: Response) {
  try {
    const { category } = req.query;
    const products = await prisma.product.findMany({
      where: category ? { category: String(category) } : undefined,
      orderBy: [{ popular: "desc" }, { sales: "desc" }],
    });
    res.json({
      success: true,
      data: products.map((p) =>
        safeProduct(p as unknown as Record<string, unknown>),
      ),
      count: products.length,
    });
  } catch (err) {
    console.error("[products/getAll]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ─── GET single by slug (public) ──────────────────────────────────────────────
export async function getProduct(req: Request, res: Response) {
  try {
    const slug = String(req.params.slug ?? "");
    const product = await prisma.product.findUnique({ where: { slug } });
    if (!product) {
      res.status(404).json({ success: false, error: "Product not found" });
      return;
    }
    res.json({
      success: true,
      data: safeProduct(product as unknown as Record<string, unknown>),
    });
  } catch (err) {
    console.error("[products/getOne]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ─── CREATE (admin) ───────────────────────────────────────────────────────────
export async function createProduct(req: Request, res: Response) {
  try {
    const body = req.body as Record<string, unknown>;

    if (!body.slug || !body.title || !body.category) {
      res.status(400).json({
        success: false,
        error: "slug, title, and category are required",
      });
      return;
    }
    if (body.price === undefined || body.originalPrice === undefined) {
      res.status(400).json({
        success: false,
        error: "price and originalPrice are required",
      });
      return;
    }

    const data = coerceProduct(body) as Parameters<
      typeof prisma.product.create
    >[0]["data"];

    const product = await prisma.product.create({ data });
    res.status(201).json({
      success: true,
      data: safeProduct(product as unknown as Record<string, unknown>),
    });
  } catch (err: unknown) {
    const prismaErr = err as { code?: string };
    if (prismaErr.code === "P2002") {
      res.status(409).json({ success: false, error: "Slug already exists" });
      return;
    }
    console.error("[products/create]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ─── UPDATE (admin) ───────────────────────────────────────────────────────────
export async function updateProduct(req: Request, res: Response) {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) {
      res.status(400).json({ success: false, error: "Invalid id" });
      return;
    }
    const data = coerceProduct(req.body as Record<string, unknown>);
    const product = await prisma.product.update({ where: { id }, data });
    res.json({
      success: true,
      data: safeProduct(product as unknown as Record<string, unknown>),
    });
  } catch (err: unknown) {
    const prismaErr = err as { code?: string };
    if (prismaErr.code === "P2002") {
      res.status(409).json({ success: false, error: "Slug already exists" });
      return;
    }
    console.error("[products/update]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ─── DELETE (admin) ───────────────────────────────────────────────────────────
export async function deleteProduct(req: Request, res: Response) {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) {
      res.status(400).json({ success: false, error: "Invalid id" });
      return;
    }
    await prisma.product.delete({ where: { id } });
    res.json({ success: true, data: null });
  } catch (err) {
    console.error("[products/delete]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}
