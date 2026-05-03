// src/hooks/useProjects.ts
// All project data fetching and mutations in one place
// Uses React Query for caching, loading states, and background refetching

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { projectsApi } from "../services/api";
import type { CreateProjectInput, UpdateProjectInput } from "../types/index";

// Cache key — used to invalidate queries after mutations
const PROJECTS_KEY = "projects";

// ─────────────────────────────────────────────────────────────────
// useProjects
// Fetch all projects, optionally filtered by category or featured
// Used by: Projects section on homepage
// ─────────────────────────────────────────────────────────────────

export function useProjects(params?: {
  category?: string;
  featured?: boolean;
}) {
  return useQuery({
    queryKey: [PROJECTS_KEY, params],
    queryFn: async () => {
      const res = await projectsApi.getAll(params);
      return res.data.data ?? [];
    },
    staleTime: 1000 * 60 * 5, // cache for 5 minutes
  });
}

// ─────────────────────────────────────────────────────────────────
// useProject
// Fetch a single project by slug
// Used by: ProjectDetail page /projects/:slug
// ─────────────────────────────────────────────────────────────────

export function useProject(slug: string) {
  return useQuery({
    queryKey: ["project", slug],
    queryFn: async () => {
      const res = await projectsApi.getBySlug(slug);
      return res.data.data ?? null;
    },
    enabled: !!slug, // don't fetch if slug is empty
    staleTime: 1000 * 60 * 5,
  });
}

// ─────────────────────────────────────────────────────────────────
// useCreateProject — Admin
// ─────────────────────────────────────────────────────────────────

export function useCreateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateProjectInput) =>
      projectsApi.create(data).then((r) => r.data.data!),

    onSuccess: () => {
      // Invalidate all project queries so lists refresh automatically
      queryClient.invalidateQueries({ queryKey: [PROJECTS_KEY] });
    },
  });
}

// ─────────────────────────────────────────────────────────────────
// useUpdateProject — Admin
// ─────────────────────────────────────────────────────────────────

export function useUpdateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateProjectInput }) =>
      projectsApi.update(id, data).then((r) => r.data.data!),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [PROJECTS_KEY] });
    },
  });
}

// ─────────────────────────────────────────────────────────────────
// useDeleteProject — Admin
// ─────────────────────────────────────────────────────────────────

export function useDeleteProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => projectsApi.delete(id).then((r) => r.data),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [PROJECTS_KEY] });
    },
  });
}

// ─────────────────────────────────────────────────────────────────
// useReorderProjects — Admin
// ─────────────────────────────────────────────────────────────────

export function useReorderProjects() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (items: { id: number; order: number }[]) =>
      projectsApi.reorder(items).then((r) => r.data),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [PROJECTS_KEY] });
    },
  });
}
