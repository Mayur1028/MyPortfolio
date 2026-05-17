// src/hooks/useProducts.ts

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { productsApi } from "../services/api";
import type { Product } from "../types/index";

// ─────────────────────────────────────────────────────────────────
// Normalizer — guarantees every field is safe before it hits a component.
// Runs on every product coming from the API (list + single).
// ─────────────────────────────────────────────────────────────────
function normalizeProduct(p: Product): Product {
  return {
    ...p,
    title: p.title ?? "",
    slug: p.slug ?? "",
    shortDescription: p.shortDescription ?? "", // ← ADD
    longDescription: p.longDescription ?? null, // ← ADD
    category: p.category ?? "SaaS",
    price: Number(p.price) || 0,
    originalPrice: Number(p.originalPrice) || 0,
    badge: p.badge ?? null,
    videoUrl: p.videoUrl ?? null,
    githubRepo: p.githubRepo ?? null,
    demoUrl: p.demoUrl ?? null, // ← ADD
    docsUrl: p.docsUrl ?? null, // ← ADD
    version: p.version ?? null, // ← ADD
    lastUpdated: p.lastUpdated ?? null, // ← ADD
    licenseType: p.licenseType ?? "Commercial", // ← ADD
    rating: Number(p.rating) || 0,
    reviews: Number(p.reviews) || 0,
    sales: Number(p.sales) || 0,
    popular: p.popular ?? false,
    createdAt: p.createdAt ?? "",
    features: Array.isArray(p.features) ? p.features : [],
    techStack: Array.isArray(p.techStack) ? p.techStack : [], // ← ADD
    previewImages: Array.isArray(p.previewImages) ? p.previewImages : [], // ← ADD
    requirements: Array.isArray(p.requirements) ? p.requirements : [], // ← ADD
    supportedPlatforms: Array.isArray(p.supportedPlatforms)
      ? p.supportedPlatforms
      : [], // ← ADD
  };
}

const PRODUCTS_KEY = ["products"] as const;

// ─────────────────────────────────────────────────────────────────
// useProducts — fetch all (with optional category filter)
// Used by: Store section, admin products list
// ─────────────────────────────────────────────────────────────────
export function useProducts(params?: { category?: string }) {
  return useQuery({
    queryKey: params?.category
      ? [...PRODUCTS_KEY, params.category]
      : PRODUCTS_KEY,
    queryFn: async (): Promise<Product[]> => {
      const res = await productsApi.getAll(params);
      const raw = (res.data.data ?? []) as Product[];
      return raw.map(normalizeProduct);
    },
    staleTime: 1000 * 60 * 5,
  });
}

// ─────────────────────────────────────────────────────────────────
// useProduct — fetch single by slug
// Used by: ProductDetail page /store/:slug
// ─────────────────────────────────────────────────────────────────
export function useProduct(slug: string) {
  return useQuery({
    queryKey: [...PRODUCTS_KEY, "detail", slug],
    queryFn: async (): Promise<Product | null> => {
      const res = await productsApi.getBySlug(slug);
      const raw = (res.data.data ?? null) as Product | null;
      return raw ? normalizeProduct(raw) : null;
    },
    enabled: !!slug,
    staleTime: 1000 * 60 * 5,
    retry: false, // don't retry 404s
  });
}

// ─────────────────────────────────────────────────────────────────
// useCreateProduct — admin
// ─────────────────────────────────────────────────────────────────
export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<Product>): Promise<Product> => {
      const res = await productsApi.create(data);
      return normalizeProduct(res.data.data as Product);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: PRODUCTS_KEY }),
  });
}

// ─────────────────────────────────────────────────────────────────
// useUpdateProduct — admin
// ─────────────────────────────────────────────────────────────────
export function useUpdateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number;
      data: Partial<Product>;
    }): Promise<Product> => {
      const res = await productsApi.update(id, data);
      return normalizeProduct(res.data.data as Product);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: PRODUCTS_KEY }),
  });
}

// ─────────────────────────────────────────────────────────────────
// useDeleteProduct — admin
// ─────────────────────────────────────────────────────────────────
export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number): Promise<number> => {
      await productsApi.delete(id);
      return id;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: PRODUCTS_KEY }),
  });
}
