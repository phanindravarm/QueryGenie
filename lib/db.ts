import initSqlJs, { Database } from "sql.js";
import type { SqlJsStatic } from "sql.js";

let SQL: SqlJsStatic | null = null;

async function getSql(): Promise<SqlJsStatic> {
  if (!SQL) {
    SQL = await initSqlJs({
      locateFile: (file: string) =>
        `https://sql.js.org/dist/${file}`,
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
