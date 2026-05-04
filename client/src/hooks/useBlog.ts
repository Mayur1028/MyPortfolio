// src/hooks/useBlog.ts

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { blogApi } from "../services/api";
import type { BlogPost } from "../types/index";

// ─────────────────────────────────────────────────────────────────
// Normalizer
// ─────────────────────────────────────────────────────────────────
export function normalizeBlogPost(p: BlogPost): BlogPost {
  return {
    ...p,
    title: p.title ?? "",
    slug: p.slug ?? "",
    excerpt: p.excerpt ?? "",
    content: p.content ?? "",
    category: p.category ?? "General",
    readTime: p.readTime ?? "1 min read",
    coverImage: p.coverImage ?? null,
    sectionImages: p.sectionImages ?? "[]",
    authorName: p.authorName ?? null,
    authorTitle: p.authorTitle ?? null,
    authorAvatar: p.authorAvatar ?? null,
    metaTitle: p.metaTitle ?? null,
    metaDescription: p.metaDescription ?? null,
    featured: p.featured ?? false,
    published: p.published ?? false,
    publishedAt: p.publishedAt ?? null,
    views: Number(p.views) || 0,
    likes: Number(p.likes) || 0,
    tags: Array.isArray(p.tags) ? p.tags : [],
    createdAt: p.createdAt ?? "",
    updatedAt: p.updatedAt ?? "",
  };
}

const BLOG_KEY = ["blog"] as const;

// ─────────────────────────────────────────────────────────────────
// useBlogs — fetch all published posts (public)
// ─────────────────────────────────────────────────────────────────
export function useBlogs(params?: {
  featured?: boolean;
  category?: string;
  limit?: number;
}) {
  return useQuery({
    queryKey: [...BLOG_KEY, params],
    queryFn: async (): Promise<BlogPost[]> => {
      const res = await blogApi.getAll(params);
      return ((res.data.data ?? []) as BlogPost[]).map(normalizeBlogPost);
    },
    staleTime: 1000 * 60 * 5,
  });
}

// ─────────────────────────────────────────────────────────────────
// useBlogPost — fetch single by slug
// ─────────────────────────────────────────────────────────────────
export function useBlogPost(slug: string) {
  return useQuery({
    queryKey: [...BLOG_KEY, "post", slug],
    queryFn: async (): Promise<BlogPost | null> => {
      const res = await blogApi.getBySlug(slug);
      const raw = res.data.data ?? null;
      return raw ? normalizeBlogPost(raw as BlogPost) : null;
    },
    enabled: !!slug,
    staleTime: 1000 * 60 * 5,
    retry: false,
  });
}

// ─────────────────────────────────────────────────────────────────
// useAdminBlogs — all posts including drafts (admin)
// ─────────────────────────────────────────────────────────────────
export function useAdminBlogs() {
  return useQuery({
    queryKey: [...BLOG_KEY, "admin"],
    queryFn: async (): Promise<BlogPost[]> => {
      const res = await blogApi.getAll({ published: undefined as any });
      return ((res.data.data ?? []) as BlogPost[]).map(normalizeBlogPost);
    },
    staleTime: 1000 * 60 * 2,
  });
}

// ─────────────────────────────────────────────────────────────────
// Mutations
// ─────────────────────────────────────────────────────────────────
export function useCreateBlogPost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<BlogPost>): Promise<BlogPost> => {
      const res = await blogApi.create(data);
      return normalizeBlogPost(res.data.data as BlogPost);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: BLOG_KEY }),
  });
}

export function useUpdateBlogPost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number;
      data: Partial<BlogPost>;
    }): Promise<BlogPost> => {
      const res = await blogApi.update(id, data);
      return normalizeBlogPost(res.data.data as BlogPost);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: BLOG_KEY }),
  });
}

export function useDeleteBlogPost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number): Promise<number> => {
      await blogApi.delete(id);
      return id;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: BLOG_KEY }),
  });
}

export function useLikeBlogPost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await blogApi.like(id);
      return res.data.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: BLOG_KEY }),
  });
}
