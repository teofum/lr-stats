export const ACCENT_STORAGE_KEY = "lr-stats-accent";

export const ACCENT_IDS = [
  "slate",
  "sky",
  "rose",
  "lime",
  "emerald",
  "indigo",
  "taupe",
] as const;

export type AccentId = (typeof ACCENT_IDS)[number];

export const DEFAULT_ACCENT: AccentId = "slate";

export function isAccentId(value: unknown): value is AccentId {
  return (
    typeof value === "string" &&
    (ACCENT_IDS as readonly string[]).includes(value)
  );
}

export function applyAccent(accent: AccentId): void {
  document.documentElement.dataset.accent = accent;
}

export function readStoredAccent(): AccentId {
  try {
    const stored = window.localStorage.getItem(ACCENT_STORAGE_KEY);
    return isAccentId(stored) ? stored : DEFAULT_ACCENT;
  } catch {
    return DEFAULT_ACCENT;
  }
}

export function storeAccent(accent: AccentId): void {
  try {
    window.localStorage.setItem(ACCENT_STORAGE_KEY, accent);
  } catch {
    // Storage can be unavailable (private mode/quota); the in-memory choice
    // still applies for this visit.
  }
}
