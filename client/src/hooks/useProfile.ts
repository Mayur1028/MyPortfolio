// src/hooks/useProfile.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { profileApi } from "../services/api";
import type { Profile } from "../types";

const KEY = ["profile"];

export function useProfile() {
  return useQuery({
    queryKey: KEY,
    queryFn: async () => {
      const res = await profileApi.get();
      return res.data.data ?? null;
    },
    staleTime: 1000 * 60 * 5,
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<Profile>) => {
      const res = await profileApi.update(data);
      return res.data.data!;
    },
    onSuccess: (updated) => {
      qc.setQueryData(KEY, updated);
    },
  });
}
