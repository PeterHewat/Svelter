import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { getLocalStorageOrMemory } from "./storage";

/**
 * Available theme modes.
 * - `light`: Force light theme
 * - `dark`: Force dark theme
 * - `system`: Follow system preference
 */
export type ThemeMode = "light" | "dark" | "system";

/**
 * Resolved theme (what's actually applied to the DOM).
 */
export type ResolvedTheme = "light" | "dark";

interface ThemeState {
  /** User's theme preference */
  mode: ThemeMode;
  /** Resolved theme based on mode and system preference */
  resolvedTheme: ResolvedTheme;
  /** Set theme mode */
  setMode: (mode: ThemeMode) => void;
  /** Update resolved theme (called when system preference changes) */
  updateResolvedTheme: () => void;
}

/** Options for {@link applyThemeToDOM}. */
export interface ApplyThemeOptions {
  /** Cross-fade the page when the View Transitions API is available. */
  animate?: boolean;
}

type DocumentWithViewTransition = Document & {
  startViewTransition?: (updateCallback: () => void) => unknown;
};

/**
 * Get the system's preferred color scheme.
 *
 * @returns The system's preferred theme
 */
export function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

/**
 * Resolve the theme based on mode and system preference.
 *
 * @param mode - The theme mode to resolve
 * @returns The resolved theme
 */
export function resolveTheme(mode: ThemeMode): ResolvedTheme {
  if (mode === "system") {
    return getSystemTheme();
  }
  return mode;
}

/**
 * Human-readable name for the theme mode the toggle will switch to.
 *
 * @param targetMode - Resolved theme after toggling
 * @param labels - Optional localized light/dark labels
 */
export function themeToggleTargetLabel(
  targetMode: ResolvedTheme,
  labels: { light?: string; dark?: string } = {},
): string {
  const light = labels.light ?? "Light";
  const dark = labels.dark ?? "Dark";
  return targetMode === "light" ? light : dark;
}

/**
 * Tooltip and title for the shared theme toggle (web + marketing init.js).
 *
 * @param targetMode - Resolved theme after toggling
 * @param labels - Optional localized light/dark labels
 */
export function themeToggleTitle(
  targetMode: ResolvedTheme,
  labels: { light?: string; dark?: string } = {},
): string {
  return `Switch to ${themeToggleTargetLabel(targetMode, labels)}`;
}

/**
 * Accessible name for the theme toggle button.
 *
 * @param targetMode - Resolved theme after toggling
 * @param labels - Optional localized light/dark labels
 */
export function themeToggleAriaLabel(
  targetMode: ResolvedTheme,
  labels: { light?: string; dark?: string } = {},
): string {
  return `${themeToggleTitle(targetMode, labels)} theme.`;
}

/**
 * Whether the user prefers reduced motion.
 *
 * @returns `true` when motion should be minimized
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Apply theme to the document root element.
 * Adds/removes the `dark` class on the `<html>` element.
 *
 * @param theme - The theme to apply
 * @param options - Pass `animate: true` for user-initiated theme changes
 */
export function applyThemeToDOM(
  theme: ResolvedTheme,
  options: ApplyThemeOptions = {},
): void {
  if (typeof document === "undefined") return;

  const { animate = false } = options;

  const apply = () => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  };

  if (animate && !prefersReducedMotion()) {
    const doc = document as DocumentWithViewTransition;
    if (typeof doc.startViewTransition === "function") {
      doc.startViewTransition(apply);
      return;
    }
  }

  apply();
}

/**
 * Zustand store for theme management.
 *
 * Persists user preference to localStorage and syncs with system preference.
 *
 * @example
 * // In a component
 * const { mode, resolvedTheme, setMode } = useThemeStore();
 *
 * // Toggle between light and dark
 * setMode(resolvedTheme === 'dark' ? 'light' : 'dark');
 *
 * // Follow system preference
 * setMode('system');
 */
export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      mode: "system",
      resolvedTheme: resolveTheme("system"),

      setMode: (mode: ThemeMode) => {
        const resolvedTheme = resolveTheme(mode);
        applyThemeToDOM(resolvedTheme, { animate: true });
        set({ mode, resolvedTheme });
      },

      updateResolvedTheme: () => {
        const { mode, resolvedTheme: previous } = get();
        const resolvedTheme = resolveTheme(mode);
        applyThemeToDOM(resolvedTheme, {
          animate: resolvedTheme !== previous,
        });
        set({ resolvedTheme });
      },
    }),
    {
      name: "theme",
      storage: createJSONStorage(getLocalStorageOrMemory),
      partialize: (state) => ({ mode: state.mode }),
      onRehydrateStorage: () => (state) => {
        // Apply theme after rehydration from localStorage
        if (state) {
          const resolvedTheme = resolveTheme(state.mode);
          applyThemeToDOM(resolvedTheme);
          state.resolvedTheme = resolvedTheme;
        }
      },
    },
  ),
);

/**
 * Initialize theme system.
 * Sets up system preference listener and applies initial theme.
 * Call this once at app startup.
 *
 * @returns Cleanup function to remove event listener
 *
 * @example
 * // In app layout onMount
 * useEffect(() => {
 *   return initializeTheme();
 * }, []);
 */
export function initializeTheme(): () => void {
  if (typeof window === "undefined" || !window.matchMedia) {
    return () => {};
  }
  // Apply initial theme
  const { mode, updateResolvedTheme } = useThemeStore.getState();
  applyThemeToDOM(resolveTheme(mode));

  // Listen for system preference changes
  const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const handleChange = () => {
    updateResolvedTheme();
  };

  mediaQuery.addEventListener("change", handleChange);

  return () => {
    mediaQuery.removeEventListener("change", handleChange);
  };
}
