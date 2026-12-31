"use client";

import { X } from "lucide-react";
import {
  FILTER_PROPERTIES,
  findProperty,
  getProperty,
  operatorsForProperty,
  type FilterClause,
  type FilterOperator,
  type FilterScalar,
  type FilterValue,
  type PropertyDefinition,
  type PropertyOption,
} from "@/lib/catalog";
import { useQueryStore } from "@/stores/query-store";
import Select from "@/components/ui/Select";

const UI_OPERATORS: readonly FilterOperator[] = [
  "eq",
  "neq",
  "contains",
  "gt",
  "gte",
  "lt",
  "lte",
  "between",
  "isSet",
  "isNotSet",
];

const OPERATOR_LABELS: Record<FilterOperator, string> = {
  eq: "is",
  neq: "is not",
  in: "in",
  notIn: "not in",
  gt: "greater than",
  gte: "at least",
  lt: "less than",
  lte: "at most",
  between: "between",
  contains: "contains",
  isSet: "is set",
  isNotSet: "is not set",
};

const PROPERTY_OPTIONS: PropertyOption[] = FILTER_PROPERTIES.map(
  (property) => ({ value: property.id, label: property.label }),
);

const INPUT_CLASSES =
  "h-9 w-full rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-900 shadow-sm outline-none transition-colors placeholder:text-zinc-400 focus-visible:ring-2 focus-visible:ring-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500";

interface FilterRowProps {
  filter: FilterClause;
  filterSetId: string;
  dynamicOptions: Record<string, PropertyOption[]>;
}

function allowedOperators(property: PropertyDefinition): FilterOperator[] {
  return operatorsForProperty(property).filter((operator) =>
    UI_OPERATORS.includes(operator),
  );
}

function optionsForProperty(
  property: PropertyDefinition,
  dynamicOptions: Record<string, PropertyOption[]>,
): PropertyOption[] {
  return property.options
    ? [...property.options]
    : (dynamicOptions[property.id] ?? []);
}

function defaultFilterValue(
  property: PropertyDefinition,
  options: PropertyOption[],
  operator: FilterOperator,
): FilterValue {
  if (operator === "isSet" || operator === "isNotSet") {
    return null;
  }
  if (operator === "between") {
    return ["", ""];
  }
  if (options.length > 0) {
    return options[0].value;
  }
  if (property.type === "boolean") {
    return "true";
  }
  return "";
}

function inputTypeFor(property: PropertyDefinition): "number" | "date" | "text" {
  if (property.type === "number") {
    return "number";
  }
  if (property.type === "date") {
    return "date";
  }
  return "text";
}

export default function FilterRow({
  filter,
  filterSetId,
  dynamicOptions,
}: FilterRowProps) {
  const updateFilter = useQueryStore((state) => state.updateFilter);
  const removeFilter = useQueryStore((state) => state.removeFilter);

  const property = findProperty(filter.property) ?? FILTER_PROPERTIES[0];
  const options = optionsForProperty(property, dynamicOptions);
  const operators = allowedOperators(property);
  const isUnary = filter.operator === "isSet" || filter.operator === "isNotSet";
  const inputType = inputTypeFor(property);

  function handlePropertyChange(nextPropertyId: string) {
    const nextProperty = getProperty(nextPropertyId);
    const nextOperators = allowedOperators(nextProperty);
    const nextOperator = nextOperators.includes("eq")
      ? "eq"
      : (nextOperators[0] ?? "eq");
    const nextOptions = optionsForProperty(nextProperty, dynamicOptions);

    updateFilter(filterSetId, filter.id, {
      property: nextPropertyId,
      operator: nextOperator,
      value: defaultFilterValue(nextProperty, nextOptions, nextOperator),
    });
  }

  function handleOperatorChange(nextOperator: FilterOperator) {
    let nextValue: FilterValue = filter.value;

    if (nextOperator === "isSet" || nextOperator === "isNotSet") {
      nextValue = null;
    } else if (nextOperator === "between") {
      nextValue = Array.isArray(filter.value)
        ? (filter.value as FilterValue)
        : ["", ""];
    } else {
      if (Array.isArray(filter.value)) {
        nextValue = filter.value[0] ?? "";
      } else if (filter.value === null) {
        nextValue = defaultFilterValue(property, options, nextOperator);
      }
      if (options.length > 0) {
        const current = String(nextValue ?? "");
        if (!options.some((option) => option.value === current)) {
          nextValue = options[0].value;
        }
      }
    }

    updateFilter(filterSetId, filter.id, {
      operator: nextOperator,
      value: nextValue,
    });
  }

  function handleScalarChange(nextValue: string) {
    updateFilter(filterSetId, filter.id, { value: nextValue });
  }

  function handleBetweenChange(index: 0 | 1, nextValue: string) {
    const current = Array.isArray(filter.value)
      ? ([...filter.value] as [FilterScalar, FilterScalar])
      : (["", ""] as [FilterScalar, FilterScalar]);
    current[index] = nextValue;
    updateFilter(filterSetId, filter.id, { value: current });
  }

  const scalarValue =
    typeof filter.value === "string" || typeof filter.value === "number"
      ? String(filter.value)
      : "";
  const pairValue = Array.isArray(filter.value) ? filter.value : ["", ""];

  return (
    <div className="grid gap-2 rounded-lg border border-zinc-200 p-3 sm:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,1.5fr)_auto] sm:items-center dark:border-zinc-800">
      <Select
        value={property.id}
        onValueChange={handlePropertyChange}
        options={PROPERTY_OPTIONS}
        aria-label="Filter property"
      />

      <Select
        value={filter.operator}
        onValueChange={(value) =>
          handleOperatorChange(value as FilterOperator)
        }
        options={operators.map((operator) => ({
          value: operator,
          label: OPERATOR_LABELS[operator],
        }))}
        aria-label="Filter operator"
      />

      {isUnary ? (
        <div className="flex h-9 items-center text-xs text-zinc-500 dark:text-zinc-400">
          No value needed
        </div>
      ) : filter.operator === "between" ? (
        <div className="grid grid-cols-2 gap-2">
          <input
            type={inputType}
            value={String(pairValue[0] ?? "")}
            onChange={(event) => handleBetweenChange(0, event.target.value)}
            aria-label={`${property.label} minimum`}
            placeholder="Min"
            className={INPUT_CLASSES}
          />
          <input
            type={inputType}
            value={String(pairValue[1] ?? "")}
            onChange={(event) => handleBetweenChange(1, event.target.value)}
            aria-label={`${property.label} maximum`}
            placeholder="Max"
            className={INPUT_CLASSES}
          />
        </div>
      ) : options.length > 0 ? (
        <Select
          value={scalarValue}
          onValueChange={handleScalarChange}
          options={options}
          aria-label={`${property.label} value`}
        />
      ) : (
        <input
          type={inputType}
          value={scalarValue}
          onChange={(event) => handleScalarChange(event.target.value)}
          aria-label={`${property.label} value`}
          placeholder="Value"
          className={INPUT_CLASSES}
        />
      )}

      <button
        type="button"
        onClick={() => removeFilter(filterSetId, filter.id)}
        aria-label={`Remove ${property.label} filter`}
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
