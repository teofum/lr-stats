"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import {
  DEFAULT_THEME,
  applyTheme,
  readStoredTheme,
  storeTheme,
  type Theme,
} from "@/lib/theme";
import { ToggleGroup, ToggleItem } from "@/components/ui/toggle-group";
import { Tooltip } from "@/components/ui/tooltip";

const THEME_CHANGE_EVENT = "lr-stats-theme-change";

const THEME_OPTIONS = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const satisfies ReadonlyArray<{
  value: Theme;
  label: string;
  icon: typeof Sun;
}>;

function subscribeTheme(callback: () => void): () => void {
  const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const handleMediaChange = () => {
    if (readStoredTheme() === "system") {
      applyTheme("system");
    }
  };
  window.addEventListener("storage", callback);
  window.addEventListener(THEME_CHANGE_EVENT, callback);
  mediaQuery.addEventListener("change", handleMediaChange);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(THEME_CHANGE_EVENT, callback);
    mediaQuery.removeEventListener("change", handleMediaChange);
  };
}

export default function ThemeToggle() {
  const theme = useSyncExternalStore(
    subscribeTheme,
    readStoredTheme,
    () => DEFAULT_THEME,
  );

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  function handleThemeChange(nextValue: string) {
    if (nextValue !== "light" && nextValue !== "dark" && nextValue !== "system") {
      return;
    }
    storeTheme(nextValue);
    applyTheme(nextValue);
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  }

  return (
    <ToggleGroup
      type="single"
      value={theme}
      onValueChange={handleThemeChange}
      aria-label="Color theme"
    >
      {THEME_OPTIONS.map((option) => {
        const Icon = option.icon;
        return (
          <Tooltip key={option.value} content={option.label}>
            <ToggleItem
              value={option.value}
              size="icon"
              aria-label={`${option.label} theme`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
            </ToggleItem>
          </Tooltip>
        );
      })}
    </ToggleGroup>
  );
}
