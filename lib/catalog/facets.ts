import type { Database } from "sql.js";
import { executeSql } from "./engine";
import {
  formatPropertyValue,
  getProperty,
  joinKeysToSql,
  type PropertyOption,
} from "./properties";

/**
 * Return selectable values for a filter input. Static options come from the
 * registry; dynamic ones are fetched with a whitelisted DISTINCT query.
 */
export interface NumericRange {
  min: number;
  max: number;
}

export function queryPropertyRange(
  db: Database,
  propertyId: string,
): NumericRange | null {
  const property = getProperty(propertyId);
  if (property.type !== "number") {
    throw new Error(`${property.label} is not a numeric property.`);
  }

  const expression = property.expression;
  const sql = `
SELECT MIN(${expression}) AS min_value, MAX(${expression}) AS max_value
FROM Adobe_images AS image
${joinKeysToSql(property.joins)}
WHERE ${expression} IS NOT NULL
`.trim();

  const result = executeSql(db, { key: "range", sql, params: [] });
  const row = result.rows[0];
  const min = Number(row?.min_value);
  const max = Number(row?.max_value);
  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    return null;
  }
  return { min, max };
}

export function queryPropertyOptions(
  db: Database,
  propertyId: string,
): PropertyOption[] {
  const property = getProperty(propertyId);

  if (property.options) {
    return [...property.options];
  }
  if (property.optionsSource !== "distinct") {
    return [];
  }

  const expression = property.expression;
  const sql = `
SELECT DISTINCT CAST(${expression} AS TEXT) AS value
FROM Adobe_images AS image
${joinKeysToSql(property.joins)}
WHERE ${expression} IS NOT NULL
ORDER BY value ASC
LIMIT 500
`.trim();

  const result = executeSql(db, { key: "options", sql, params: [] });
  return result.rows
    .map((row) => row.value)
    .filter((value): value is string | number => value !== null)
    .map((value) => ({
      value: String(value),
      label: formatPropertyValue(property, value),
    }));
}
