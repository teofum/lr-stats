"use client";

import { X } from "lucide-react";
import {
  CUSTOM_FILTER_PROPERTIES,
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
import { IconButtonWithTooltip } from "@/components/ui/icon-button-with-tooltip";
import { Input } from "@/components/ui/input";
import { NumberInput } from "@/components/ui/number-input";
import { Select, SelectItem } from "@/components/ui/select";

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

const PROPERTY_OPTIONS: PropertyOption[] = CUSTOM_FILTER_PROPERTIES.map(
  (property) => ({ value: property.id, label: property.label }),
);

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

function inputTypeFor(
  property: PropertyDefinition,
): "number" | "date" | "text" {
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

  const property =
    CUSTOM_FILTER_PROPERTIES.find((entry) => entry.id === filter.property) ??
    CUSTOM_FILTER_PROPERTIES[0];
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
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <div className="grid min-w-0 gap-2 sm:flex-1 sm:grid-cols-15">
        <div className="min-w-0 sm:col-span-5">
          <Select
            value={property.id}
            onValueChange={handlePropertyChange}
            triggerProps={{ "aria-label": "Filter property" }}
          >
            {PROPERTY_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </Select>
        </div>

        <div className="min-w-0 sm:col-span-4">
          <Select
            value={filter.operator}
            onValueChange={(value) =>
              handleOperatorChange(value as FilterOperator)
            }
            triggerProps={{ "aria-label": "Filter operator" }}
          >
            {operators.map((operator) => (
              <SelectItem key={operator} value={operator}>
                {OPERATOR_LABELS[operator]}
              </SelectItem>
            ))}
          </Select>
        </div>

        <div className="min-w-0 sm:col-span-6">
          {isUnary ? (
            <div className="flex h-8 items-center text-sm text-neutral-500 dark:text-neutral-400">
              No value needed
            </div>
          ) : filter.operator === "between" ? (
            <div className="grid grid-cols-2 gap-2">
              {inputType === "number" ? (
                <>
                  <NumberInput
                    value={String(pairValue[0] ?? "")}
                    onValueChange={(value) => handleBetweenChange(0, value)}
                    aria-label={`${property.label} minimum`}
                    placeholder="Min"
                  />
                  <NumberInput
                    value={String(pairValue[1] ?? "")}
                    onValueChange={(value) => handleBetweenChange(1, value)}
                    aria-label={`${property.label} maximum`}
                    placeholder="Max"
                  />
                </>
              ) : (
                <>
                  <Input
                    type={inputType}
                    value={String(pairValue[0] ?? "")}
                    onChange={(event) =>
                      handleBetweenChange(0, event.target.value)
                    }
                    aria-label={`${property.label} minimum`}
                    placeholder="Min"
                  />
                  <Input
                    type={inputType}
                    value={String(pairValue[1] ?? "")}
                    onChange={(event) =>
                      handleBetweenChange(1, event.target.value)
                    }
                    aria-label={`${property.label} maximum`}
                    placeholder="Max"
                  />
                </>
              )}
            </div>
          ) : options.length > 0 ? (
            <Select
              value={scalarValue}
              onValueChange={handleScalarChange}
              triggerProps={{ "aria-label": `${property.label} value` }}
            >
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </Select>
          ) : inputType === "number" ? (
            <NumberInput
              value={scalarValue}
              onValueChange={handleScalarChange}
              aria-label={`${property.label} value`}
              placeholder="Value"
            />
          ) : (
            <Input
              type={inputType}
              value={scalarValue}
              onChange={(event) => handleScalarChange(event.target.value)}
              aria-label={`${property.label} value`}
              placeholder="Value"
            />
          )}
        </div>
      </div>

      <IconButtonWithTooltip
        label={`Remove ${property.label} filter`}
        onClick={() => removeFilter(filterSetId, filter.id)}
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </IconButtonWithTooltip>
    </div>
  );
}
