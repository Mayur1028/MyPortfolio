// src/hooks/useProducts.ts
// All product data fetching and mutations — mirrors the useProjects pattern exactly.

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { productsApi } from "../services/api";
import type { Product } from "../types/index";

const PRODUCTS_KEY = ["products"] as const;

// ─────────────────────────────────────────────────────────────────
// useProducts
// Fetch all products, optionally filtered by category.
// Used by: Store section on homepage + admin list
// ─────────────────────────────────────────────────────────────────
export function useProducts(params?: { category?: string }) {
  return useQuery({
    queryKey: params?.category
      ? [...PRODUCTS_KEY, params.category]
      : PRODUCTS_KEY,
    queryFn: async (): Promise<Product[]> => {
      const res = await productsApi.getAll(params);
      return (res.data.data ?? []) as Product[];
    },
    staleTime: 1000 * 60 * 5,
  });
}

// ─────────────────────────────────────────────────────────────────
// useProduct
// Fetch a single product by slug.
// Used by: ProductDetail page /store/:slug
// ─────────────────────────────────────────────────────────────────
export function useProduct(slug: string) {
  return useQuery({
    queryKey: [...PRODUCTS_KEY, "detail", slug],
    queryFn: async (): Promise<Product | null> => {
      const res = await productsApi.getBySlug(slug);
      return (res.data.data ?? null) as Product | null;
    },
    enabled: !!slug,
    staleTime: 1000 * 60 * 5,
    retry: false, // don't retry 404s
  });
}

// ─────────────────────────────────────────────────────────────────
// useCreateProduct — Admin
// ─────────────────────────────────────────────────────────────────
export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<Product>): Promise<Product> => {
      const res = await productsApi.create(data);
      return res.data.data as Product;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: PRODUCTS_KEY });
    },
  });
}

// ─────────────────────────────────────────────────────────────────
// useUpdateProduct — Admin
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
      return res.data.data as Product;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: PRODUCTS_KEY });
    },
  });
}

// ─────────────────────────────────────────────────────────────────
// useDeleteProduct — Admin
// ─────────────────────────────────────────────────────────────────
export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number): Promise<number> => {
      await productsApi.delete(id);
      return id;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: PRODUCTS_KEY });
    },
  });
}
