import type { Database } from "sql.js";
import { CATALOG_TABLES, REQUIRED_CATALOG_TABLES } from "./schema";
import type { BreakdownEntry, CatalogStats, DailyPhotoCount } from "./types";

/**
 * Centralized home for all SQL used by the app. UI components and the loader
 * should never contain raw queries.
 */

const REQUIRED_TABLES_SQL = `
  SELECT name
  FROM sqlite_master
  WHERE type = 'table'
    AND name IN (${REQUIRED_CATALOG_TABLES.map((name) => `'${name}'`).join(", ")})
`;

const TOTAL_IMAGES_SQL = `
  SELECT COUNT(*) AS totalImages
  FROM ${CATALOG_TABLES.images}
`;

// Counts include virtual copies, matching the total image count above.
const CAMERA_BREAKDOWN_SQL = `
  SELECT COALESCE(camera.value, 'Unknown') AS name,
         COUNT(*) AS count
  FROM ${CATALOG_TABLES.images} AS image
  JOIN ${CATALOG_TABLES.exif} AS exif
    ON exif.image = image.id_local
  LEFT JOIN ${CATALOG_TABLES.cameras} AS camera
    ON camera.id_local = exif.cameraModelRef
  GROUP BY COALESCE(camera.value, 'Unknown')
  ORDER BY count DESC, name ASC
`;

const LENS_BREAKDOWN_SQL = `
  SELECT COALESCE(lens.value, 'Unknown') AS name,
         COUNT(*) AS count
  FROM ${CATALOG_TABLES.images} AS image
  JOIN ${CATALOG_TABLES.exif} AS exif
    ON exif.image = image.id_local
  LEFT JOIN ${CATALOG_TABLES.lenses} AS lens
    ON lens.id_local = exif.lensRef
  GROUP BY COALESCE(lens.value, 'Unknown')
  ORDER BY count DESC, name ASC
`;

const DAILY_ACTIVITY_SQL = `
  SELECT substr(captureTime, 1, 10) AS date,
         COUNT(*) AS count
  FROM ${CATALOG_TABLES.images}
  WHERE captureTime IS NOT NULL
    AND length(captureTime) >= 10
  GROUP BY substr(captureTime, 1, 10)
  ORDER BY date ASC
`;

interface RawBreakdownRow {
  name: string;
  count: number;
}

interface RawActivityRow {
  date: string;
  count: number;
}

function queryRows<T>(db: Database, sql: string): T[] {
  const results = db.exec(sql);
  if (results.length === 0) {
    return [];
  }

  const [{ columns, values }] = results;
  return values.map((row) => {
    const entry: Record<string, unknown> = {};
    columns.forEach((column, index) => {
      entry[column] = row[index];
    });
    return entry as T;
  });
}

export function assertLightroomCatalog(db: Database): void {
  const presentTables = new Set(
    queryRows<{ name: string }>(db, REQUIRED_TABLES_SQL).map(
      (row) => row.name,
    ),
  );
  const missing = REQUIRED_CATALOG_TABLES.filter(
    (table) => !presentTables.has(table),
  );

  if (missing.length > 0) {
    throw new Error(
      `This file doesn't look like a Lightroom Classic catalog (missing table${missing.length > 1 ? "s" : ""}: ${missing.join(", ")}).`,
    );
  }
}

function toBreakdown(
  rows: RawBreakdownRow[],
  totalImages: number,
): BreakdownEntry[] {
  return rows.map((row) => ({
    name: row.name,
    count: Number(row.count),
    share: totalImages > 0 ? Number(row.count) / totalImages : 0,
  }));
}

export function queryCatalogStats(db: Database): CatalogStats {
  const [totalRow] = queryRows<{ totalImages: number }>(
    db,
    TOTAL_IMAGES_SQL,
  );
  const totalImages = Number(totalRow?.totalImages ?? 0);

  const cameras = toBreakdown(
    queryRows<RawBreakdownRow>(db, CAMERA_BREAKDOWN_SQL),
    totalImages,
  );
  const lenses = toBreakdown(
    queryRows<RawBreakdownRow>(db, LENS_BREAKDOWN_SQL),
    totalImages,
  );
  const activity: DailyPhotoCount[] = queryRows<RawActivityRow>(
    db,
    DAILY_ACTIVITY_SQL,
  ).map((row) => ({
    date: row.date,
    count: Number(row.count),
  }));

  return { totalImages, cameras, lenses, activity };
}
