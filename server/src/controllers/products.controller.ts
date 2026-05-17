// portfolio-backend/src/controllers/products.controller.ts

import { Request, Response } from "express";
import prisma from "../lib/prisma";
import { broadcast, productHtml } from "../lib/mailer";

// ─────────────────────────────────────────────────────────────────
// helpers
// ─────────────────────────────────────────────────────────────────

function toStringArray(val: unknown): string[] {
  if (Array.isArray(val)) return val.map(String).filter(Boolean);
  if (typeof val === "string" && val.trim()) {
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

// Strips any owner/host prefix from a GitHub repo field.
// "Mayur1028/finxl_wms"       → "finxl_wms"
// "github.com/Mayur1028/repo" → "repo"
// "finxl_wms"                 → "finxl_wms"  (unchanged)
function sanitizeGithubRepo(raw: string): string {
  const parts = raw.trim().split("/").filter(Boolean);
  return parts[parts.length - 1] ?? raw.trim();
}

function serialize(p: Record<string, unknown>) {
  return {
    ...p,
    shortDescription:
      typeof p.shortDescription === "string" ? p.shortDescription : "",
    longDescription:
      typeof p.longDescription === "string" ? p.longDescription : "",
    licenseType:
      typeof p.licenseType === "string" ? p.licenseType : "Commercial",
    badge: p.badge ?? null,
    videoUrl: p.videoUrl ?? null,
    demoUrl: p.demoUrl ?? null,
    docsUrl: p.docsUrl ?? null,
    githubRepo: p.githubRepo ?? null,
    version: p.version ?? null,
    lastUpdated: p.lastUpdated ?? null,
    rating: Number(p.rating) || 0,
    reviews: Number(p.reviews) || 0,
    sales: Number(p.sales) || 0,
    price: Number(p.price) || 0,
    originalPrice: Number(p.originalPrice) || 0,
    popular: Boolean(p.popular),
    features: toStringArray(p.features),
    techStack: toStringArray(p.techStack),
    previewImages: toStringArray(p.previewImages),
    requirements: toStringArray(p.requirements),
    supportedPlatforms: toStringArray(p.supportedPlatforms),
  };
}

function parseBody(body: Record<string, unknown>) {
  const out: Record<string, unknown> = {};

  if (body.slug !== undefined) out.slug = String(body.slug).trim();
  if (body.title !== undefined) out.title = String(body.title).trim();
  if (body.shortDescription !== undefined)
    out.shortDescription = String(body.shortDescription).slice(0, 300).trim();
  if (body.longDescription !== undefined)
    out.longDescription = String(body.longDescription).slice(0, 2000).trim();
  if (body.category !== undefined) out.category = String(body.category).trim();
  if (body.price !== undefined) out.price = Number(body.price);
  if (body.originalPrice !== undefined)
    out.originalPrice = Number(body.originalPrice);

  if (body.badge !== undefined)
    out.badge = body.badge ? String(body.badge).trim() : null;
  if (body.demoUrl !== undefined)
    out.demoUrl = body.demoUrl ? String(body.demoUrl).trim() : null;
  if (body.docsUrl !== undefined)
    out.docsUrl = body.docsUrl ? String(body.docsUrl).trim() : null;
  if (body.videoUrl !== undefined)
    out.videoUrl = body.videoUrl ? String(body.videoUrl).trim() : null;
  if (body.version !== undefined)
    out.version = body.version ? String(body.version).trim() : null;

  // githubRepo — strip any accidental owner/host prefix
  // e.g. "Mayur1028/finxl_wms" → "finxl_wms"
  if (body.githubRepo !== undefined) {
    out.githubRepo = body.githubRepo
      ? sanitizeGithubRepo(String(body.githubRepo))
      : null;
  }

  if (body.licenseType !== undefined)
    out.licenseType = String(body.licenseType).trim();
  if (body.rating !== undefined) out.rating = Number(body.rating);
  if (body.reviews !== undefined) out.reviews = Number(body.reviews);
  if (body.sales !== undefined) out.sales = Number(body.sales);
  if (body.popular !== undefined)
    out.popular = body.popular === true || body.popular === "true";

  if (body.lastUpdated !== undefined)
    out.lastUpdated = body.lastUpdated
      ? new Date(String(body.lastUpdated))
      : null;

  if (body.features !== undefined) out.features = toStringArray(body.features);
  if (body.techStack !== undefined)
    out.techStack = toStringArray(body.techStack);
  if (body.previewImages !== undefined)
    out.previewImages = toStringArray(body.previewImages).slice(0, 6);
  if (body.requirements !== undefined)
    out.requirements = toStringArray(body.requirements);
  if (body.supportedPlatforms !== undefined)
    out.supportedPlatforms = toStringArray(body.supportedPlatforms);

  return out;
}

// ─────────────────────────────────────────────────────────────────
// GET /api/products  (public)
// ─────────────────────────────────────────────────────────────────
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
        serialize(p as unknown as Record<string, unknown>),
      ),
      count: products.length,
    });
  } catch (err) {
    console.error("[products/getAll]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ─────────────────────────────────────────────────────────────────
// GET /api/products/:slug  (public)
// ─────────────────────────────────────────────────────────────────
export async function getProduct(req: Request, res: Response) {
  try {
    const slug = String(req.params.slug ?? "").trim();
    if (!slug) {
      res.status(400).json({ success: false, error: "Slug is required" });
      return;
    }

    const product = await prisma.product.findUnique({ where: { slug } });
    if (!product) {
      res.status(404).json({ success: false, error: "Product not found" });
      return;
    }

    res.json({
      success: true,
      data: serialize(product as unknown as Record<string, unknown>),
    });
  } catch (err) {
    console.error("[products/getOne]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ─────────────────────────────────────────────────────────────────
// POST /api/products  (admin)
// ─────────────────────────────────────────────────────────────────
export async function createProduct(req: Request, res: Response) {
  try {
    const body = req.body as Record<string, unknown>;

    if (!body.slug || !body.title || !body.category) {
      res.status(400).json({
        success: false,
        error: "slug, title and category are required",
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

    const data = parseBody(body) as Parameters<
      typeof prisma.product.create
    >[0]["data"];
    const product = await prisma.product.create({ data });

    if (product.popular) {
      broadcast(`New Product: ${product.title}`, (email) =>
        productHtml(
          {
            title: product.title,
            shortDescription: product.shortDescription,
            slug: product.slug,
            price: product.price,
          },
          email,
        ),
      ).catch(console.error);
    }

    res.status(201).json({
      success: true,
      data: serialize(product as unknown as Record<string, unknown>),
    });
  } catch (err: unknown) {
    if ((err as { code?: string }).code === "P2002") {
      res.status(409).json({ success: false, error: "Slug already exists" });
      return;
    }
    console.error("[products/create]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ─────────────────────────────────────────────────────────────────
// PUT /api/products/:id  (admin)
// ─────────────────────────────────────────────────────────────────
export async function updateProduct(req: Request, res: Response) {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) {
      res.status(400).json({ success: false, error: "Invalid id" });
      return;
    }

    const existing = await prisma.product.findUnique({
      where: { id },
      select: { popular: true },
    });

    const data = parseBody(req.body as Record<string, unknown>);
    const product = await prisma.product.update({ where: { id }, data });

    const justPopular = !existing?.popular && product.popular;
    if (justPopular) {
      broadcast(`New Product: ${product.title}`, (email) =>
        productHtml(
          {
            title: product.title,
            shortDescription: product.shortDescription,
            slug: product.slug,
            price: product.price,
          },
          email,
        ),
      ).catch(console.error);
    }

    res.json({
      success: true,
      data: serialize(product as unknown as Record<string, unknown>),
    });
  } catch (err: unknown) {
    if ((err as { code?: string }).code === "P2002") {
      res.status(409).json({ success: false, error: "Slug already exists" });
      return;
    }
    if ((err as { code?: string }).code === "P2025") {
      res.status(404).json({ success: false, error: "Product not found" });
      return;
    }
    console.error("[products/update]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ─────────────────────────────────────────────────────────────────
// DELETE /api/products/:id  (admin)
// ─────────────────────────────────────────────────────────────────
export async function deleteProduct(req: Request, res: Response) {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) {
      res.status(400).json({ success: false, error: "Invalid id" });
      return;
    }
    await prisma.product.delete({ where: { id } });
    res.json({ success: true, data: null });
  } catch (err: unknown) {
    if ((err as { code?: string }).code === "P2025") {
      res.status(404).json({ success: false, error: "Product not found" });
      return;
    }
    console.error("[products/delete]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}
