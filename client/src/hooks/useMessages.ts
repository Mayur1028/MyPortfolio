// src/hooks/useMessages.ts
// React Query hooks for the messages resource

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { messagesApi } from "../services/api";
import type { Message } from "../types";

const MESSAGES_KEY = ["messages"] as const;

// ─── Public ──────────────────────────────────────────────────────

/** POST /messages — submit contact form */
export function useSendMessage() {
  return useMutation({
    mutationFn: messagesApi.send,
  });
}

// ─── Admin ───────────────────────────────────────────────────────

/** GET /messages — fetch all (admin) */
export function useMessages() {
  return useQuery<Message[]>({
    queryKey: MESSAGES_KEY,
    queryFn: async () => {
      const res = await messagesApi.getAll();
      return res.data.data ?? [];
    },
  });
}

/** PATCH /messages/:id/read */
export function useMarkRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => messagesApi.markRead(id),
    onSuccess: (_data, id) => {
      qc.setQueryData<Message[]>(MESSAGES_KEY, (prev = []) =>
        prev.map((m) => (m.id === id ? { ...m, read: true } : m)),
      );
    },
  });
}

/** DELETE /messages/:id */
export function useDeleteMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => messagesApi.delete(id),
    onSuccess: (_data, id) => {
      qc.setQueryData<Message[]>(MESSAGES_KEY, (prev = []) =>
        prev.filter((m) => m.id !== id),
      );
    },
  });
}
