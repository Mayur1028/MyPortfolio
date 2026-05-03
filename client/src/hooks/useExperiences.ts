import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { experienceApi } from "../services/api"; // ✅ use this
import type { Experience } from "../types";

export const EXP_KEY = ["experience"] as const;

// ── Queries ─────────────────────────────────────────

export function useExperiences() {
  return useQuery({
    queryKey: EXP_KEY,
    queryFn: async (): Promise<Experience[]> => {
      const res = await experienceApi.getAll();
      return res.data.data ?? [];
    },
    staleTime: 1000 * 60 * 5,
  });
}

// ── Mutations ───────────────────────────────────────

export function useCreateExperience() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<Experience>): Promise<Experience> => {
      const res = await experienceApi.create(data);
      return res.data.data!;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: EXP_KEY }),
  });
}

export function useUpdateExperience() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number;
      data: Partial<Experience>;
    }): Promise<Experience> => {
      const res = await experienceApi.update(id, data);
      return res.data.data!;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: EXP_KEY }),
  });
}

export function useDeleteExperience() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await experienceApi.delete(id);
      return id;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: EXP_KEY }),
  });
}

export function useReorderExperiences() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (ids: number[]) => {
      await experienceApi.reorder(ids);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: EXP_KEY }),
  });
}
