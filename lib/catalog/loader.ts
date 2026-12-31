import initSqlJs, { type Database, type SqlJsStatic } from "sql.js";
import { assertLightroomCatalog } from "./queries";

let sqlPromise: Promise<SqlJsStatic> | null = null;

function getSql(): Promise<SqlJsStatic> {
  if (!sqlPromise) {
    sqlPromise = initSqlJs({
      locateFile: () => "/sql-wasm.wasm",
    });
  }
  return sqlPromise;
}

const SQLITE_HEADER = "SQLite format 3\u0000";

function isSqliteFile(bytes: Uint8Array): boolean {
  if (bytes.byteLength < SQLITE_HEADER.length) {
    return false;
  }
  for (let i = 0; i < SQLITE_HEADER.length; i += 1) {
    if (bytes[i] !== SQLITE_HEADER.charCodeAt(i)) {
      return false;
    }
  }
  return true;
}

export async function openCatalog(bytes: Uint8Array): Promise<Database> {
  if (!isSqliteFile(bytes)) {
    throw new Error(
      "That file isn't a SQLite database. Pick a Lightroom catalog (.lrcat) file.",
    );
  }

  const SQL = await getSql();
  let db: Database | null = null;

  try {
    db = new SQL.Database(bytes);
    assertLightroomCatalog(db);
    return db;
  } catch (error) {
    db?.close();
    throw error;
  }
}

export async function loadCatalogFromFile(file: File): Promise<Database> {
  const buffer = await file.arrayBuffer();
  return openCatalog(new Uint8Array(buffer));
}
