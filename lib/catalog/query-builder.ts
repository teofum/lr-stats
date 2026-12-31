import {
  getMetric,
  getProperty,
  joinKeysToSql,
  operatorsForProperty,
  type JoinKey,
  type PropertyDefinition,
} from "./properties";
import type {
  FilterClause,
  FilterOperator,
  FilterScalar,
  FilterSet,
  FilterValue,
  QueryPlan,
  QueryPlanMeta,
  SqlQuery,
  StatsQuery,
} from "./query-types";

export class QueryBuildError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "QueryBuildError";
  }
}

function coerceScalar(
  property: PropertyDefinition,
  value: FilterScalar,
): string | number {
  if (value === null || value === undefined) {
    throw new QueryBuildError(`Missing value for ${property.label}.`);
  }

  if (property.type === "number") {
    const numeric = typeof value === "number" ? value : Number(value);
    if (!Number.isFinite(numeric)) {
      throw new QueryBuildError(
        `${property.label} needs a numeric filter value.`,
      );
    }
    return numeric;
  }

  if (property.type === "boolean") {
    if (value === true || value === 1 || value === "true" || value === "1") {
      return 1;
    }
    if (value === false || value === 0 || value === "false" || value === "0") {
      return 0;
    }
    throw new QueryBuildError(`${property.label} needs a true/false value.`);
  }

  return String(value);
}

function coerceValue(
  property: PropertyDefinition,
  operator: FilterOperator,
  value: FilterValue,
): string | number | Array<string | number | null> | null {
  if (operator === "isSet" || operator === "isNotSet") {
    return null;
  }

  if (value === null) {
    throw new QueryBuildError(`Missing value for ${property.label}.`);
  }

  if (operator === "between") {
    if (!Array.isArray(value) || value.length !== 2) {
      throw new QueryBuildError(
        `${property.label} needs a start and end value.`,
      );
    }
    const start =
      value[0] === null || value[0] === ""
        ? null
        : coerceScalar(property, value[0]);
    const end =
      value[1] === null || value[1] === ""
        ? null
        : coerceScalar(property, value[1]);
    return [start, end];
  }

  if (operator === "in" || operator === "notIn") {
    const values = Array.isArray(value) ? value : [value];
    if (values.length === 0) {
      return [];
    }
    return values.map((entry) => {
      if (entry === null) {
        throw new QueryBuildError(`Missing value for ${property.label}.`);
      }
      return coerceScalar(property, entry);
    });
  }

  if (Array.isArray(value)) {
    throw new QueryBuildError(`${property.label} needs a single filter value.`);
  }
  return coerceScalar(property, value as FilterScalar);
}

function buildFilterSql(
  filter: FilterClause,
): { sql: string; params: Array<string | number> } {
  const property = getProperty(filter.property);
  if (!property.filterable) {
    throw new QueryBuildError(`${property.label} cannot be filtered.`);
  }
  if (!operatorsForProperty(property).includes(filter.operator)) {
    throw new QueryBuildError(
      `Operator "${filter.operator}" is not supported for ${property.label}.`,
    );
  }

  const expression = `(${property.expression})`;
  const value = coerceValue(property, filter.operator, filter.value);

  switch (filter.operator) {
    case "isSet":
      return { sql: `${expression} IS NOT NULL`, params: [] };
    case "isNotSet":
      return { sql: `${expression} IS NULL`, params: [] };
    case "eq":
      return {
        sql: `${expression} = ?`,
        params: [value as string | number],
      };
    case "neq":
      return {
        sql: `${expression} <> ?`,
        params: [value as string | number],
      };
    case "gt":
      return {
        sql: `${expression} > ?`,
        params: [value as string | number],
      };
    case "gte":
      return {
        sql: `${expression} >= ?`,
        params: [value as string | number],
      };
    case "lt":
      return {
        sql: `${expression} < ?`,
        params: [value as string | number],
      };
    case "lte":
      return {
        sql: `${expression} <= ?`,
        params: [value as string | number],
      };
    case "contains":
      return {
        sql: `instr(lower(CAST(${property.expression} AS TEXT)), lower(?)) > 0`,
        params: [String((value as string | number) ?? "")],
      };
    case "between": {
      const [start, end] = value as Array<string | number | null>;
      if (start === null && end === null) {
        return { sql: "1", params: [] };
      }
      if (start === null) {
        return {
          sql: `${expression} <= ?`,
          params: [end as string | number],
        };
      }
      if (end === null) {
        return {
          sql: `${expression} >= ?`,
          params: [start],
        };
      }
      return {
        sql: `${expression} BETWEEN ? AND ?`,
        params: [start, end],
      };
    }
    case "in": {
      const values = value as Array<string | number>;
      if (values.length === 0) {
        return { sql: "0", params: [] };
      }
      return {
        sql: `${expression} IN (${values.map(() => "?").join(", ")})`,
        params: values,
      };
    }
    case "notIn": {
      const values = value as Array<string | number>;
      if (values.length === 0) {
        return { sql: "1", params: [] };
      }
      return {
        sql: `${expression} NOT IN (${values.map(() => "?").join(", ")})`,
        params: values,
      };
    }
  }
}

function dimensionMeta(property: PropertyDefinition) {
  return {
    property: property.id,
    label: property.label,
    type: property.type,
    sort: property.sort,
    fillGaps: property.fillGaps,
  };
}

/**
 * Pure entry point for stats query compilation.
 *
 * Takes a StatsQuery plus its referenced FilterSet and returns one SQL query
 * (in a plan that supports additional queries later) plus metadata describing
 * how to reshape the rows into chart/table data.
 */
/**
 * Compile a grouped photo-count query for a property (e.g. camera/lens).
 * Filters on the measured property itself are excluded, so each option's
 * count reflects all other active filters as if that option were selected.
 */
export function compilePropertyCounts(
  propertyId: string,
  filterSet: FilterSet,
): SqlQuery {
  const property = getProperty(propertyId);
  const joinKeys = new Set<JoinKey>(property.joins);
  const filterParts = filterSet.filters
    .filter((filter) => filter.property !== propertyId)
    .map((filter) => {
      const filterProperty = getProperty(filter.property);
      filterProperty.joins.forEach((key) => joinKeys.add(key));
      return buildFilterSql(filter);
    });

  const params = filterParts.flatMap((part) => part.params);
  const joinsSql = joinKeysToSql(joinKeys);
  const whereSql =
    filterParts.length > 0
      ? `WHERE ${filterParts.map((part) => part.sql).join("\n  AND ")}`
      : "";

  const sql = `
SELECT
  ${property.expression} AS option_value,
  COUNT(*) AS photo_count
FROM Adobe_images AS image
${joinsSql}
${whereSql}
GROUP BY ${property.expression}
`.trim();

  return { key: "property-counts", sql, params };
}

export function compileStatsQuery(
  query: StatsQuery,
  filterSet: FilterSet,
): QueryPlan {
  if (filterSet.id !== query.filterSetId) {
    throw new QueryBuildError(
      `Query references filter set "${query.filterSetId}" but got "${filterSet.id}".`,
    );
  }

  const xProperty = getProperty(query.xAxis);
  if (!xProperty.axisable) {
    throw new QueryBuildError(`${xProperty.label} cannot be used on the X axis.`);
  }

  const metric = getMetric(query.yAxis);

  let groupProperty: PropertyDefinition | null = null;
  if (query.groupBy) {
    groupProperty = getProperty(query.groupBy);
    if (!groupProperty.groupable) {
      throw new QueryBuildError(
        `${groupProperty.label} cannot be used for grouping.`,
      );
    }
    if (groupProperty.id === xProperty.id) {
      throw new QueryBuildError("Grouping must be different from the X axis.");
    }
  }

  const joinKeys = new Set<JoinKey>([
    ...xProperty.joins,
    ...metric.joins,
    ...(groupProperty?.joins ?? []),
  ]);
  const filterParts = filterSet.filters.map((filter) => {
    const property = getProperty(filter.property);
    property.joins.forEach((key) => joinKeys.add(key));
    return buildFilterSql(filter);
  });

  const params = filterParts.flatMap((part) => part.params);
  const joinsSql = joinKeysToSql(joinKeys);
  const whereSql =
    filterParts.length > 0
      ? `WHERE ${filterParts.map((part) => part.sql).join("\n  AND ")}`
      : "";

  const groupSelect = groupProperty
    ? `${groupProperty.expression} AS group_value`
    : "NULL AS group_value";
  const groupByClause = groupProperty
    ? `, ${groupProperty.expression}`
    : "";

  const sql = `
SELECT
  ${xProperty.expression} AS x_value,
  ${groupSelect},
  ${metric.expression} AS metric_value
FROM Adobe_images AS image
${joinsSql}
${whereSql}
GROUP BY ${xProperty.expression}${groupByClause}
ORDER BY x_value ASC${groupProperty ? ", group_value ASC" : ""}
`.trim();

  const meta: QueryPlanMeta = {
    x: dimensionMeta(xProperty),
    y: {
      metric: metric.id,
      label: metric.label,
      decimals: metric.decimals,
    },
    groupBy: groupProperty ? dimensionMeta(groupProperty) : null,
    display: {
      ...query.display,
      resultFilters: query.display.resultFilters.map((filter) => ({
        ...filter,
      })),
    },
  };

  const compiled: SqlQuery = {
    key: "stats",
    sql,
    params,
  };

  return {
    queries: [compiled],
    meta,
  };
}
