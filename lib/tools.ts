import { defineTool } from "@earendil-works/pi-coding-agent"
import { obj, str } from "@earendil-works/pi-schema";
import Database from "better-sqlite3";
import path from "path";

interface TableRow {
  name: string;
}

export function createTools(dbName: string) {
  const dbPath = path.resolve(process.cwd(), "uploads", dbName);
  const db = new Database(dbPath, {
    readonly: true,
    fileMustExist: true,
  });

  const extractSchema = () => {
    const tables = db.prepare(`
      SELECT name FROM sqlite_schema
      WHERE type = 'table' AND name NOT LIKE 'sqlite_%'
    `).all() as TableRow[];

    const databaseSchema: Record<string, any> = {};

    for (const { name } of tables) {
      databaseSchema[name] = {
        columns: db.pragma(`table_info("${name}")`),
        foreignKeys: db.pragma(`foreign_key_list("${name}")`),
        indexes: db.pragma(`index_list("${name}")`)
      };
    }

    return JSON.stringify(databaseSchema, null, 2);
  };

  const getSchema = defineTool({
    name: "get_schema",
    label: "Get Database Schema",
    description: "Extract schema from the database",
    parameters: obj({}),
    execute: async () => {
      const schema = extractSchema();
      return {
        content: [{ type: "text", text: schema }],
        details: {}
      };
    }
  });

  const executeSql = defineTool({
    name: "execute_sql",
    label: "Execute SQL",
    description: "Execute a SQLite SELECT query",
    parameters: obj({ s: str() }),
    execute: async (toolCallId: string, params: unknown) => {
      const { s } = params as { s: string };
      const result = db.prepare(s).all();
      return {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        details: {}
      };
    }
  });

  return { getSchema, executeSql };
}
