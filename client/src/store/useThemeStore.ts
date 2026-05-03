import { create } from "zustand";
import { persist } from "zustand/middleware";

interface ThemeStore {
  isDark: boolean;
  toggle: () => void;
  setDark: (val: boolean) => void;
}

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set) => ({
      isDark: true, // default dark

      toggle: () =>
        set((state) => {
          const next = !state.isDark;
          applyTheme(next);
          return { isDark: next };
        }),

      setDark: (val: boolean) =>
        set(() => {
          applyTheme(val);
          return { isDark: val };
        }),
    }),
    {
      name: "portfolio-theme",
      onRehydrateStorage: () => (state) => {
        // Apply persisted theme to <html> on app load
        if (state) applyTheme(state.isDark);
      },
    },
  ),
);

function applyTheme(dark: boolean) {
  const root = document.documentElement;
  if (dark) {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
}
