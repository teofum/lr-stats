import {
  ACCENT_IDS,
  ACCENT_STORAGE_KEY,
  DEFAULT_ACCENT,
} from "./accent";

export const THEME_STORAGE_KEY = "lr-stats-theme";

export type Theme = "light" | "dark" | "system";

export const DEFAULT_THEME: Theme = "system";

export function isTheme(value: unknown): value is Theme {
  return value === "light" || value === "dark" || value === "system";
}

export function resolveDarkMode(theme: Theme, prefersDark: boolean): boolean {
  return theme === "dark" || (theme === "system" && prefersDark);
}

export function applyTheme(theme: Theme): void {
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const dark = resolveDarkMode(theme, prefersDark);
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
}

export function readStoredTheme(): Theme {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(stored) ? stored : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

export function storeTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage can be unavailable (private mode/quota); the in-memory choice
    // still applies for this visit.
  }
}

/**
 * Inline script source that applies the saved theme and accent before the
 * first paint, avoiding a flash on initial load.
 */
export const THEME_INIT_SCRIPT = `(function(){var r=document.documentElement;var t=null;try{t=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)});}catch(e){}var d=t==="dark"||(t!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);r.classList.toggle("dark",d);r.style.colorScheme=d?"dark":"light";var a=null;try{a=localStorage.getItem(${JSON.stringify(
  ACCENT_STORAGE_KEY,
)});}catch(e){}if(${JSON.stringify(
  ACCENT_IDS,
)}.indexOf(a)<0){a=${JSON.stringify(DEFAULT_ACCENT)};}r.dataset.accent=a;})();`;
