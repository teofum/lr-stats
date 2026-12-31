"use client";

import { Circle, CircleOff } from "lucide-react";
import { useState } from "react";
import { COLOR_LABEL_VALUES, COMMON_FILTER_IDS } from "@/lib/catalog";
import { useQueryStore } from "@/stores/query-store";
import { ToggleGroup, ToggleItem } from "@/components/ui/toggle-group";
import { Tooltip } from "@/components/ui/tooltip";

const COLOR_OPTIONS = [
  {
    value: COLOR_LABEL_VALUES.red,
    label: "Red",
    icon: Circle,
    tone: "red",
  },
  {
    value: COLOR_LABEL_VALUES.yellow,
    label: "Yellow",
    icon: Circle,
    tone: "yellow",
  },
  {
    value: COLOR_LABEL_VALUES.green,
    label: "Green",
    icon: Circle,
    tone: "green",
  },
  {
    value: COLOR_LABEL_VALUES.blue,
    label: "Blue",
    icon: Circle,
    tone: "sky",
  },
  {
    value: COLOR_LABEL_VALUES.purple,
    label: "Purple",
    icon: Circle,
    tone: "purple",
  },
  {
    value: COLOR_LABEL_VALUES.unlabeled,
    label: "Unlabeled",
    icon: CircleOff,
    tone: "default",
  },
] as const;

const COLOR_VALUE_SET = new Set<string>(
  COLOR_OPTIONS.map((option) => option.value),
);

function getInitialSelection(clause: {
  property: string;
  operator: string;
  value: unknown;
} | undefined): string[] {
  if (
    !clause ||
    clause.property !== "colorLabel" ||
    clause.operator !== "in" ||
    !Array.isArray(clause.value)
  ) {
    return [];
  }
  const selected = new Set(
    clause.value
      .map((value) => String(value))
      .filter((value) => COLOR_VALUE_SET.has(value)),
  );
  return COLOR_OPTIONS.map((option) => option.value).filter((value) =>
    selected.has(value),
  );
}

interface ColorLabelFilterProps {
  filterSetId: string;
}

export default function ColorLabelFilter({
  filterSetId,
}: ColorLabelFilterProps) {
  const filterSet = useQueryStore((state) => state.filterSets[filterSetId]);
  const upsertFilter = useQueryStore((state) => state.upsertFilter);
  const removeFilter = useQueryStore((state) => state.removeFilter);
  const clause = filterSet?.filters.find(
    (entry) => entry.id === COMMON_FILTER_IDS.colorLabel,
  );
  const [selected, setSelected] = useState(() => getInitialSelection(clause));

  function applySelection(nextSelected: string[]) {
    const selectedSet = new Set(nextSelected);
    const next = COLOR_OPTIONS.map((option) => option.value).filter((value) =>
      selectedSet.has(value),
    );
    setSelected(next);
    if (next.length === 0 || next.length === COLOR_OPTIONS.length) {
      removeFilter(filterSetId, COMMON_FILTER_IDS.colorLabel);
      return;
    }
    upsertFilter(filterSetId, {
      id: COMMON_FILTER_IDS.colorLabel,
      property: "colorLabel",
      operator: "in",
      value: next,
    });
  }

  return (
    <ToggleGroup
      type="multiple"
      value={selected}
      onValueChange={(values) => applySelection(values as string[])}
      aria-label="Color label filter"
    >
      {COLOR_OPTIONS.map((option) => {
        const Icon = option.icon;
        return (
          <Tooltip key={option.value} content={option.label}>
            <span className="inline-flex self-stretch">
              <ToggleItem
                value={option.value}
                size="icon"
                tone={option.tone}
                aria-label={option.label}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </ToggleItem>
            </span>
          </Tooltip>
        );
      })}
    </ToggleGroup>
  );
}
