// src/store/useAuthStore.ts
// Manages JWT token + current user info
// Token is persisted in localStorage via Zustand persist middleware

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AuthStore {
  token: string | null;
  email: string | null;

  /** Called after successful login — stores token and syncs axios header */
  setAuth: (token: string, email: string) => void;

  /** Called on logout or 401 — clears everything */
  clearAuth: () => void;

  /** Quick helper for components that just need to know if logged in */
  isAuthenticated: () => boolean;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      token: null,
      email: null,

      setAuth: (token, email) => {
        // Keep localStorage in sync so the axios interceptor picks it up
        localStorage.setItem("admin_token", token);
        set({ token, email });
      },

      clearAuth: () => {
        localStorage.removeItem("admin_token");
        set({ token: null, email: null });
      },

      isAuthenticated: () => !!get().token,
    }),
    {
      name: "portfolio-auth",
      // Only persist the token, not derived state
      partialize: (s) => ({ token: s.token, email: s.email }),
    },
  ),
);
