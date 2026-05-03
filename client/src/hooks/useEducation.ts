// src/hooks/useEducation.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { educationApi, certificationsApi } from "../services/api";
import type { Education, Certification } from "../types";

// ── Query keys ────────────────────────────────────────────────────────────────
export const EDU_KEYS = {
  education: ["education"] as const,
  certifications: ["certifications"] as const,
};

// ── Education ─────────────────────────────────────────────────────────────────

export function useEducation() {
  return useQuery({
    queryKey: EDU_KEYS.education,
    queryFn: async (): Promise<Education[]> => {
      const res = await educationApi.getAll();
      return res.data.data ?? [];
    },
    staleTime: 1000 * 60 * 5,
  });
}

export function useCreateEducation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<Education>): Promise<Education> => {
      const res = await educationApi.create(data);
      return res.data.data as Education;
    },
    onSuccess: (created) => {
      qc.setQueryData<Education[]>(EDU_KEYS.education, (prev = []) => [
        ...prev,
        created,
      ]);
    },
  });
}

export function useUpdateEducation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number;
      data: Partial<Education>;
    }): Promise<Education> => {
      const res = await educationApi.update(id, data);
      return res.data.data as Education;
    },
    onSuccess: (updated) => {
      qc.setQueryData<Education[]>(EDU_KEYS.education, (prev = []) =>
        prev.map((e) => (e.id === updated.id ? updated : e)),
      );
    },
  });
}

export function useDeleteEducation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await educationApi.delete(id);
      return id;
    },
    onSuccess: (id) => {
      qc.setQueryData<Education[]>(EDU_KEYS.education, (prev = []) =>
        prev.filter((e) => e.id !== id),
      );
    },
  });
}

// ── Certifications ────────────────────────────────────────────────────────────

export function useCertifications() {
  return useQuery({
    queryKey: EDU_KEYS.certifications,
    queryFn: async (): Promise<Certification[]> => {
      const res = await certificationsApi.getAll();
      return res.data.data ?? [];
    },
    staleTime: 1000 * 60 * 5,
  });
}

export function useCreateCertification() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (
      data: Partial<Certification>,
    ): Promise<Certification> => {
      const res = await certificationsApi.create(data);
      return res.data.data as Certification;
    },
    onSuccess: (created) => {
      qc.setQueryData<Certification[]>(EDU_KEYS.certifications, (prev = []) => [
        ...prev,
        created,
      ]);
    },
  });
}

export function useUpdateCertification() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number;
      data: Partial<Certification>;
    }): Promise<Certification> => {
      const res = await certificationsApi.update(id, data);
      return res.data.data as Certification;
    },
    onSuccess: (updated) => {
      qc.setQueryData<Certification[]>(EDU_KEYS.certifications, (prev = []) =>
        prev.map((c) => (c.id === updated.id ? updated : c)),
      );
    },
  });
}

export function useDeleteCertification() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await certificationsApi.delete(id);
      return id;
    },
    onSuccess: (id) => {
      qc.setQueryData<Certification[]>(EDU_KEYS.certifications, (prev = []) =>
        prev.filter((c) => c.id !== id),
      );
    },
  });
}
