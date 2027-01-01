"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Check, Palette } from "lucide-react";
import {
  ACCENT_IDS,
  DEFAULT_ACCENT,
  applyAccent,
  readStoredAccent,
  storeAccent,
  type AccentId,
} from "@/lib/accent";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { Tooltip } from "@/components/ui/tooltip";

const ACCENT_CHANGE_EVENT = "lr-stats-accent-change";

const ACCENT_OPTIONS: ReadonlyArray<{
  id: AccentId;
  label: string;
  swatchClass: string;
}> = [
  { id: "slate", label: "Slate", swatchClass: "bg-slate-500" },
  { id: "sky", label: "Sky", swatchClass: "bg-sky-500" },
  { id: "rose", label: "Rose", swatchClass: "bg-rose-500" },
  { id: "lime", label: "Lime", swatchClass: "bg-lime-500" },
  { id: "emerald", label: "Emerald", swatchClass: "bg-emerald-500" },
  { id: "indigo", label: "Indigo", swatchClass: "bg-indigo-500" },
  { id: "taupe", label: "Taupe", swatchClass: "bg-taupe-500" },
];

function subscribeAccent(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(ACCENT_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(ACCENT_CHANGE_EVENT, callback);
  };
}

export default function AccentToggle() {
  const accent = useSyncExternalStore(
    subscribeAccent,
    readStoredAccent,
    () => DEFAULT_ACCENT,
  );

  useEffect(() => {
    applyAccent(accent);
  }, [accent]);

  function handleAccentChange(nextAccent: AccentId) {
    storeAccent(nextAccent);
    applyAccent(nextAccent);
    window.dispatchEvent(new Event(ACCENT_CHANGE_EVENT));
  }

  return (
    <DropdownMenu
      align="end"
      trigger={
        <Tooltip content="Accent color">
          <Button variant="outline" size="icon" aria-label="Accent color">
            <Palette className="h-4 w-4" aria-hidden="true" />
          </Button>
        </Tooltip>
      }
    >
      {ACCENT_IDS.map((accentId) => {
        const option = ACCENT_OPTIONS.find((entry) => entry.id === accentId)!;
        return (
          <DropdownMenuItem
            key={option.id}
            id={option.id}
            textValue={option.label}
            onSelect={() => handleAccentChange(option.id)}
          >
            <span
              className={`h-3.5 w-3.5 shrink-0 rounded-full ${option.swatchClass}`}
              aria-hidden="true"
            />
            <span className="flex-1">{option.label}</span>
            {accent === option.id && (
              <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
          </DropdownMenuItem>
        );
      })}
    </DropdownMenu>
  );
}
