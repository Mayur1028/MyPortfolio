// portfolio-backend/src/controllers/blog.controller.ts

import { Request, Response } from "express";
import prisma from "../lib/prisma";
import { broadcast, blogHtml } from "../lib/mailer";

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

function estimateReadTime(content: string): string {
  const words = content.trim().split(/\s+/).length;
  const minutes = Math.max(1, Math.round(words / 200));
  return `${minutes} min read`;
}

function slugify(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function serialize(p: Record<string, unknown>) {
  return {
    ...p,
    excerpt: typeof p.excerpt === "string" ? p.excerpt : "",
    content: typeof p.content === "string" ? p.content : "",
    category: typeof p.category === "string" ? p.category : "General",
    readTime: typeof p.readTime === "string" ? p.readTime : "1 min read",
    coverImage: p.coverImage ?? null,
    sectionImages: typeof p.sectionImages === "string" ? p.sectionImages : "[]",
    authorName: p.authorName ?? null,
    authorTitle: p.authorTitle ?? null,
    authorAvatar: p.authorAvatar ?? null,
    metaTitle: p.metaTitle ?? null,
    metaDescription: p.metaDescription ?? null,
    featured: Boolean(p.featured),
    published: Boolean(p.published),
    publishedAt: p.publishedAt ?? null,
    views: Number(p.views) || 0,
    likes: Number(p.likes) || 0,
    tags: toStringArray(p.tags),
  };
}

// ─────────────────────────────────────────────────────────────────
// GET /api/blog  (public)
// ─────────────────────────────────────────────────────────────────
export async function getPosts(req: Request, res: Response) {
  try {
    const { featured, category, limit, published } = req.query;
    const isAdmin = !!(req as any).user;

    const where: Record<string, unknown> = {};
    if (!isAdmin) where.published = true;
    else if (published !== undefined) where.published = published === "true";
    if (featured === "true") where.featured = true;
    if (category) where.category = String(category);

    const posts = await prisma.blogPost.findMany({
      where,
      orderBy: [
        { featured: "desc" },
        { publishedAt: "desc" },
        { createdAt: "desc" },
      ],
      take: limit ? parseInt(String(limit)) : undefined,
    });

    res.json({
      success: true,
      data: posts.map((p) =>
        serialize(p as unknown as Record<string, unknown>),
      ),
      count: posts.length,
    });
  } catch (err) {
    console.error("[blog/getAll]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ─────────────────────────────────────────────────────────────────
// GET /api/blog/:slug  (public)
// ─────────────────────────────────────────────────────────────────
export async function getPost(req: Request, res: Response) {
  try {
    const slug = String(req.params.slug ?? "").trim();
    if (!slug) {
      res.status(400).json({ success: false, error: "Slug is required" });
      return;
    }

    const post = await prisma.blogPost.findUnique({ where: { slug } });
    if (!post) {
      res.status(404).json({ success: false, error: "Post not found" });
      return;
    }

    prisma.blogPost
      .update({ where: { id: post.id }, data: { views: { increment: 1 } } })
      .catch(() => {});

    res.json({
      success: true,
      data: serialize(post as unknown as Record<string, unknown>),
    });
  } catch (err) {
    console.error("[blog/getOne]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ─────────────────────────────────────────────────────────────────
// POST /api/blog  (admin)
// ─────────────────────────────────────────────────────────────────
export async function createPost(req: Request, res: Response) {
  try {
    const body = req.body as Record<string, unknown>;

    if (!body.title || !body.content) {
      res
        .status(400)
        .json({ success: false, error: "title and content are required" });
      return;
    }

    const title = String(body.title).trim();
    const content = String(body.content).trim();
    const slug = body.slug ? String(body.slug).trim() : slugify(title);

    const isPublished = body.published === true || body.published === "true";

    const data: Record<string, unknown> = {
      slug,
      title,
      content,
      excerpt: body.excerpt
        ? String(body.excerpt).slice(0, 300).trim()
        : content.slice(0, 160) + "…",
      category: body.category ? String(body.category).trim() : "General",
      readTime: body.readTime
        ? String(body.readTime)
        : estimateReadTime(content),
      tags: toStringArray(body.tags),
      sectionImages:
        typeof body.sectionImages === "string" ? body.sectionImages : "[]",
      coverImage: body.coverImage ? String(body.coverImage).trim() : null,
      authorName: body.authorName ? String(body.authorName).trim() : null,
      authorTitle: body.authorTitle ? String(body.authorTitle).trim() : null,
      authorAvatar: body.authorAvatar ? String(body.authorAvatar).trim() : null,
      metaTitle: body.metaTitle ? String(body.metaTitle).trim() : null,
      metaDescription: body.metaDescription
        ? String(body.metaDescription).trim()
        : null,
      featured: body.featured === true || body.featured === "true",
      published: isPublished,
      publishedAt: isPublished ? new Date() : null,
      views: 0,
      likes: 0,
    };

    const post = await prisma.blogPost.create({ data: data as any });

    // ── notify subscribers when published immediately on creation ──
    if (post.published) {
      broadcast(`New Post: ${post.title}`, (email) =>
        blogHtml(
          { title: post.title, excerpt: post.excerpt, slug: post.slug },
          email,
        ),
      ).catch(console.error);
    }

    res.status(201).json({
      success: true,
      data: serialize(post as unknown as Record<string, unknown>),
    });
  } catch (err: unknown) {
    if ((err as { code?: string }).code === "P2002") {
      res.status(409).json({ success: false, error: "Slug already exists" });
      return;
    }
    console.error("[blog/create]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ─────────────────────────────────────────────────────────────────
// PUT /api/blog/:id  (admin)
// ─────────────────────────────────────────────────────────────────
export async function updatePost(req: Request, res: Response) {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) {
      res.status(400).json({ success: false, error: "Invalid id" });
      return;
    }

    // Fetch current state BEFORE updating — needed for publish transition check
    const existing = await prisma.blogPost.findUnique({
      where: { id },
      select: { published: true, publishedAt: true },
    });

    const body = req.body as Record<string, unknown>;
    const data: Record<string, unknown> = {};

    if (body.slug !== undefined) data.slug = String(body.slug).trim();
    if (body.title !== undefined) data.title = String(body.title).trim();
    if (body.excerpt !== undefined)
      data.excerpt = String(body.excerpt).slice(0, 300).trim();
    if (body.content !== undefined) {
      data.content = String(body.content).trim();
      if (body.readTime === undefined)
        data.readTime = estimateReadTime(data.content as string);
    }
    if (body.readTime !== undefined) data.readTime = String(body.readTime);
    if (body.category !== undefined)
      data.category = String(body.category).trim();
    if (body.tags !== undefined) data.tags = toStringArray(body.tags);
    if (body.sectionImages !== undefined)
      data.sectionImages = String(body.sectionImages);
    if (body.coverImage !== undefined)
      data.coverImage = body.coverImage ? String(body.coverImage).trim() : null;
    if (body.authorName !== undefined)
      data.authorName = body.authorName ? String(body.authorName).trim() : null;
    if (body.authorTitle !== undefined)
      data.authorTitle = body.authorTitle
        ? String(body.authorTitle).trim()
        : null;
    if (body.authorAvatar !== undefined)
      data.authorAvatar = body.authorAvatar
        ? String(body.authorAvatar).trim()
        : null;
    if (body.metaTitle !== undefined)
      data.metaTitle = body.metaTitle ? String(body.metaTitle).trim() : null;
    if (body.metaDescription !== undefined)
      data.metaDescription = body.metaDescription
        ? String(body.metaDescription).trim()
        : null;
    if (body.featured !== undefined)
      data.featured = body.featured === true || body.featured === "true";
    if (body.views !== undefined) data.views = Number(body.views);
    if (body.likes !== undefined) data.likes = Number(body.likes);

    if (body.published !== undefined) {
      const isPublished = body.published === true || body.published === "true";
      data.published = isPublished;
      // Only stamp publishedAt the first time it goes live
      if (isPublished && !existing?.publishedAt) {
        data.publishedAt = new Date();
      }
    }

    const post = await prisma.blogPost.update({ where: { id }, data });

    // ── notify subscribers only on the unpublished → published transition ──
    const justPublished = !existing?.published && post.published;
    if (justPublished) {
      broadcast(`New Post: ${post.title}`, (email) =>
        blogHtml(
          { title: post.title, excerpt: post.excerpt, slug: post.slug },
          email,
        ),
      ).catch(console.error);
    }

    res.json({
      success: true,
      data: serialize(post as unknown as Record<string, unknown>),
    });
  } catch (err: unknown) {
    if ((err as { code?: string }).code === "P2002") {
      res.status(409).json({ success: false, error: "Slug already exists" });
      return;
    }
    if ((err as { code?: string }).code === "P2025") {
      res.status(404).json({ success: false, error: "Post not found" });
      return;
    }
    console.error("[blog/update]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ─────────────────────────────────────────────────────────────────
// DELETE /api/blog/:id  (admin)
// ─────────────────────────────────────────────────────────────────
export async function deletePost(req: Request, res: Response) {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) {
      res.status(400).json({ success: false, error: "Invalid id" });
      return;
    }
    await prisma.blogPost.delete({ where: { id } });
    res.json({ success: true, data: null });
  } catch (err: unknown) {
    if ((err as { code?: string }).code === "P2025") {
      res.status(404).json({ success: false, error: "Post not found" });
      return;
    }
    console.error("[blog/delete]", err);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}

// ─────────────────────────────────────────────────────────────────
// PATCH /api/blog/:id/like  (public)
// ─────────────────────────────────────────────────────────────────
export async function likePost(req: Request, res: Response) {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) {
      res.status(400).json({ success: false, error: "Invalid id" });
      return;
    }
    const post = await prisma.blogPost.update({
      where: { id },
      data: { likes: { increment: 1 } },
      select: { id: true, likes: true },
    });
    res.json({ success: true, data: post });
  } catch (err: unknown) {
    if ((err as { code?: string }).code === "P2025") {
      res.status(404).json({ success: false, error: "Post not found" });
      return;
    }
    res.status(500).json({ success: false, error: "Internal server error" });
  }
}
