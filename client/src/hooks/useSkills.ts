// src/hooks/useSkills.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { skillsApi } from "../services/api";
import type { Skill, SkillCategory } from "../types";

// ─────────────────────────────────────────────────────────────────────────────
// Query keys
// ─────────────────────────────────────────────────────────────────────────────
export const SKILLS_KEYS = {
  categories: ["skills", "categories"] as const,
  pool: ["skills", "pool"] as const,
};

// Extended type used throughout the admin page
export type CatWithSkills = SkillCategory & { skills: Skill[] };

// ─────────────────────────────────────────────────────────────────────────────
// useSkillCategories
// Public + admin — fetches all categories with their skills (filters __pool__)
// ─────────────────────────────────────────────────────────────────────────────
export function useSkillCategories() {
  return useQuery({
    queryKey: SKILLS_KEYS.categories,
    queryFn: async (): Promise<CatWithSkills[]> => {
      const res = await skillsApi.getCategories();
      const all = (res.data.data ?? []) as CatWithSkills[];
      return all.filter((c) => c.title !== "__pool__");
    },
    staleTime: 1000 * 60 * 5,
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// useSkillPool
// Admin only — fetches the unassigned skills pool
// ─────────────────────────────────────────────────────────────────────────────
export function useSkillPool() {
  return useQuery({
    queryKey: SKILLS_KEYS.pool,
    queryFn: async (): Promise<Skill[]> => {
      const res = await skillsApi.getPool();
      return res.data.data ?? [];
    },
    staleTime: 1000 * 60 * 2,
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// useCreateCategory
// ─────────────────────────────────────────────────────────────────────────────
export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (title: string): Promise<CatWithSkills> => {
      const res = await skillsApi.createCategory({ title, icon: "Code" });
      return { ...(res.data.data as SkillCategory), skills: [] };
    },
    onSuccess: (newCat) => {
      qc.setQueryData<CatWithSkills[]>(SKILLS_KEYS.categories, (prev = []) => [
        ...prev,
        newCat,
      ]);
    },
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// useUpdateCategory
// ─────────────────────────────────────────────────────────────────────────────
export function useUpdateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number;
      data: { title?: string; icon?: string; order?: number };
    }) => {
      const res = await skillsApi.updateCategory(id, data);
      return res.data.data as SkillCategory;
    },
    onSuccess: (updated) => {
      qc.setQueryData<CatWithSkills[]>(SKILLS_KEYS.categories, (prev = []) =>
        prev.map((c) => (c.id === updated.id ? { ...c, ...updated } : c)),
      );
    },
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// useDeleteCategory
// ─────────────────────────────────────────────────────────────────────────────
export function useDeleteCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await skillsApi.deleteCategory(id);
      return id;
    },
    onSuccess: (id) => {
      qc.setQueryData<CatWithSkills[]>(SKILLS_KEYS.categories, (prev = []) =>
        prev.filter((c) => c.id !== id),
      );
    },
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// useAddToPool
// ─────────────────────────────────────────────────────────────────────────────
export function useAddToPool() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (name: string): Promise<Skill> => {
      const res = await skillsApi.addToPool(name);
      return res.data.data as Skill;
    },
    onSuccess: (skill) => {
      qc.setQueryData<Skill[]>(SKILLS_KEYS.pool, (prev = []) => [
        ...prev,
        skill,
      ]);
    },
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// useAssignSkill  — pool → category with proficiency level
// ─────────────────────────────────────────────────────────────────────────────
export function useAssignSkill() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      skillId: number;
      categoryId: number;
      level: number;
    }): Promise<Skill> => {
      const res = await skillsApi.assignSkill(payload);
      return res.data.data as Skill;
    },
    onSuccess: (updated) => {
      // Remove from pool
      qc.setQueryData<Skill[]>(SKILLS_KEYS.pool, (prev = []) =>
        prev.filter((s) => s.id !== updated.id),
      );
      // Remove from any existing category, then add to target
      qc.setQueryData<CatWithSkills[]>(SKILLS_KEYS.categories, (prev = []) =>
        prev.map((c) => {
          if (c.id === updated.categoryId) {
            // add to target (replace if already there to avoid duplicates)
            const without = c.skills.filter((s) => s.id !== updated.id);
            return { ...c, skills: [...without, updated] };
          }
          // remove from any other category
          return { ...c, skills: c.skills.filter((s) => s.id !== updated.id) };
        }),
      );
    },
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// useUnassignSkill  — category → pool
// ─────────────────────────────────────────────────────────────────────────────
export function useUnassignSkill() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (skill: Skill): Promise<Skill> => {
      await skillsApi.unassignSkill(skill.id);
      return skill;
    },
    onSuccess: (skill) => {
      // Remove from all categories
      qc.setQueryData<CatWithSkills[]>(SKILLS_KEYS.categories, (prev = []) =>
        prev.map((c) => ({
          ...c,
          skills: c.skills.filter((s) => s.id !== skill.id),
        })),
      );
      // Add back to pool with default level
      qc.setQueryData<Skill[]>(SKILLS_KEYS.pool, (prev = []) => [
        ...prev,
        { ...skill, level: 80 },
      ]);
    },
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// useDeleteSkillFromPool
// ─────────────────────────────────────────────────────────────────────────────
export function useDeleteSkillFromPool() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await skillsApi.deleteSkill(id);
      return id;
    },
    onSuccess: (id) => {
      qc.setQueryData<Skill[]>(SKILLS_KEYS.pool, (prev = []) =>
        prev.filter((s) => s.id !== id),
      );
    },
  });
}
