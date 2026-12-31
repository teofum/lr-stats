import type { Database } from "sql.js";
import type { QueryPlan, RawQueryResult, SqlQuery } from "./query-types";

export function executeSql(db: Database, query: SqlQuery): RawQueryResult {
  const statement = db.prepare(query.sql);
  try {
    if (query.params.length > 0) {
      statement.bind(query.params);
    }

    const columns = statement.getColumnNames();
    const rows: Array<Record<string, unknown>> = [];
    while (statement.step()) {
      rows.push(statement.getAsObject());
    }

    return { key: query.key, columns, rows };
  } finally {
    statement.free();
  }
}

export function executeQueryPlan(
  db: Database,
  plan: QueryPlan,
): RawQueryResult[] {
  return plan.queries.map((query) => executeSql(db, query));
}
