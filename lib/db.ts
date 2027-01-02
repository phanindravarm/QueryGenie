import initSqlJs, { Database, DatabaseTable } from "sql.js";
import type { SqlJsStatic } from "sql.js";

let SQL: SqlJsStatic | null = null;

async function getSql(): Promise<SqlJsStatic> {
  if (!SQL) {
    SQL = await initSqlJs({
      locateFile: () => `/sql-wasm.wasm`,
    });
  }
  return SQL;
}

export async function loadDatabase(file: File): Promise<Database> {
  const sqlPromise = getSql();
  const bufferPromise = file.arrayBuffer();
  const [sql, buffer] = await Promise.all([sqlPromise, bufferPromise]);
  return new sql.Database(new Uint8Array(buffer));
}

export function extractSchema(db: Database): string {
  const tables = db.exec(
    "SELECT name FROM sqlite_schema WHERE type = 'table' AND name NOT LIKE 'sqlite_%'"
  );

  if (!tables.length || !tables[0].values.length) {
    return JSON.stringify({});
  }

  const schema: Record<string, unknown> = {};

  for (const [name] of tables[0].values) {
    const tableName = name as string;
    const columns = db.exec(`PRAGMA table_info("${tableName}")`);
    const foreignKeys = db.exec(`PRAGMA foreign_key_list("${tableName}")`);
    const indexes = db.exec(`PRAGMA index_list("${tableName}")`);

    schema[tableName] = {
      columns: columns[0]?.values.map((row: unknown[]) => ({
        cid: row[0],
        name: row[1],
        type: row[2],
        notnull: row[3],
        dflt_value: row[4],
        pk: row[5],
      })) ?? [],
      foreignKeys: foreignKeys[0]?.values.map((row: unknown[]) => ({
        id: row[0],
        seq: row[1],
        table: row[2],
        from: row[3],
        to: row[4],
      })) ?? [],
      indexes: indexes[0]?.values.map((row: unknown[]) => ({
        seq: row[0],
        name: row[1],
        unique: row[2],
      })) ?? [],
    };
  }

  return JSON.stringify(schema, null, 2);
}

export function executeQuery(db: Database, sql: string): Record<string, unknown>[] {
  const results = db.exec(sql);
  if (!results.length) return [];

  const { columns, values } = results[0];
  return values.map((row: unknown[]) => {
    const obj: Record<string, unknown> = {};
    columns.forEach((col: string, i: number) => {
      obj[col] = row[i];
    });
    return obj;
  });
}


export function getTableData(db: Database, tableName: string, limit = 200): DatabaseTable {
  const escapedName = `"${tableName.replace(/"/g, '""')}"`;

  const query = db.exec(`SELECT * FROM ${escapedName} LIMIT ${limit}`);
  const schema = db.exec(`PRAGMA table_info(${escapedName})`);

  const columns = query[0]?.columns ??
    schema[0]?.values.map((row: unknown[]) => String(row[1])) ?? [];

  const rows = query[0]?.values.map((values: unknown[]) =>
    Object.fromEntries(
      columns.map((column: string, index: number) => [column, values[index]])
    )
  ) ?? [];

  return { columns, rows };
}

export function getTableNames(db: Database): string[] {
  const tables = db.exec(
    "SELECT name FROM sqlite_schema WHERE type = 'table' AND name NOT LIKE 'sqlite_%'"
  );
  if (!tables.length) return [];
  return tables[0].values.map((row: unknown[]) => String(row[0]));
}

export interface ColumnInfo {
  name: string;
  type: string;
  pk: boolean;
  notnull: boolean;
}

export function getTableColumns(db: Database, tableName: string): ColumnInfo[] {
  const escapedName = `"${tableName.replace(/"/g, '""')}"`;
  const result = db.exec(`PRAGMA table_info(${escapedName})`);
  if (!result.length) return [];
  return result[0].values.map((row: unknown[]) => ({
    name: String(row[1]),
    type: String(row[2] ?? ""),
    pk: row[5] === 1,
    notnull: row[3] === 1,
  }));
}