"use client";

import { useRef, useState, useCallback } from "react";
import { DatabaseUpload } from "@/components/DatabaseUpload";
import { Sidebar } from "@/components/Sidebar";
import { QueryEditor } from "@/components/QueryEditor";
import { ResultsTable } from "@/components/ResultsTable";
import {
  loadDatabase,
  extractSchema,
  executeQuery,
  getTableNames,
  getTableColumns,
} from "@/lib/db";
import type { Database } from "sql.js";
import type { ColumnInfo } from "@/lib/db";

export default function Home() {
  const [db, setDb] = useState<Database | null>(null);
  const [dbName, setDbName] = useState("");
  const [schema, setSchema] = useState("");
  const [tables, setTables] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [queryLoading, setQueryLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [results, setResults] = useState<Record<string, unknown>[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [aiResponse, setAiResponse] = useState<string | null>(null);

  const editorRef = useRef<{
    insertText: (text: string) => void;
    setSql: (sql: string) => void;
  } | null>(null);

  const handleFileSelected = useCallback(async (file: File) => {
    setLoading(true);
    try {
      if (db) db.close();

      const newDb = await loadDatabase(file);
      const dbSchema = extractSchema(newDb);
      const tableNames = getTableNames(newDb);

      setDb(newDb);
      setDbName(file.name);
      setSchema(dbSchema);
      setTables(tableNames);
      setResults(null);
      setError(null);
      setAiResponse(null);
    } catch (err) {
      console.error("Failed to load database:", err);
      setError("Failed to load database. Please check the file and try again.");
    } finally {
      setLoading(false);
    }
  }, [db]);

  const handleRunQuery = useCallback(
    (sql: string) => {
      if (!db) return;
      setQueryLoading(true);
      setError(null);
      setAiResponse(null);
      try {
        const queryResults = executeQuery(db, sql);
        setResults(queryResults);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Query execution failed";
        setError(message);
        setResults(null);
      } finally {
        setQueryLoading(false);
      }
    },
    [db]
  );

  const handleAskAI = useCallback(
    async (question: string) => {
      if (!db || !schema) return;
      setAiLoading(true);
      setError(null);
      setAiResponse(null);

      try {
        const res = await fetch("/api/query", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: question, schema }),
        });

        const data = await res.json();
        const reply = data.reply || "";

        // Extract SQL from code block
        const sqlMatch = reply.match(/```sql\n([\s\S]*?)```/);
        if (sqlMatch) {
          const generatedSql = sqlMatch[1].trim();
          editorRef.current?.setSql(generatedSql);

          try {
            const queryResults = executeQuery(db, generatedSql);
            setResults(queryResults);
          } catch (err: unknown) {
            const message = err instanceof Error ? err.message : "Query execution failed";
            setError(message);
            setResults(null);
          }

          const explanation = reply.replace(/```sql\n[\s\S]*?```/, "").trim();
          if (explanation) setAiResponse(explanation);
        } else {
          setAiResponse(reply);
        }
      } catch (err) {
        console.error("AI query failed:", err);
        setError("Failed to get AI response. Please try again.");
      } finally {
        setAiLoading(false);
      }
    },
    [db, schema]
  );

  const handleTableClick = useCallback(
    (table: string) => {
      const escaped = `"${table.replace(/"/g, '""')}"`;
      const sql = `SELECT * FROM ${escaped} LIMIT 200`;
      editorRef.current?.setSql(sql);
      handleRunQuery(sql);
    },
    [handleRunQuery]
  );

  const handleColumnClick = useCallback((column: string) => {
    editorRef.current?.insertText(column);
  }, []);

  const handleGetColumns = useCallback(
    (table: string): ColumnInfo[] => {
      if (!db) return [];
      return getTableColumns(db, table);
    },
    [db]
  );

  const handleChangeDatabase = useCallback(() => {
    if (db) db.close();
    setDb(null);
    setDbName("");
    setSchema("");
    setTables([]);
    setResults(null);
    setError(null);
    setAiResponse(null);
  }, [db]);

  if (!db) {
    return (
      <div className="h-screen flex flex-col bg-zinc-950">
        <header className="flex items-center justify-center py-6 border-b border-zinc-800">
          <h1 className="text-2xl font-bold text-zinc-100 tracking-tight">
            Query<span className="text-blue-400">Genie</span>
          </h1>
        </header>
        <DatabaseUpload onFileSelected={handleFileSelected} loading={loading} />
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-zinc-950 text-zinc-100">
      <header className="flex items-center justify-between px-4 py-2 border-b border-zinc-800 bg-zinc-950 shrink-0">
        <h1 className="text-sm font-bold tracking-tight">
          Query<span className="text-blue-400">Genie</span>
        </h1>
      </header>

      <div className="flex flex-1 min-h-0">
        <div className="w-60 shrink-0">
          <Sidebar
            dbName={dbName}
            tables={tables}
            getColumns={handleGetColumns}
            onTableClick={handleTableClick}
            onColumnClick={handleColumnClick}
            onChangeDatabase={handleChangeDatabase}
          />
        </div>

        <div className="flex flex-col flex-1 min-w-0">
          <QueryEditor
            onRunQuery={handleRunQuery}
            onAskAI={handleAskAI}
            loading={queryLoading}
            aiLoading={aiLoading}
            editorRef={editorRef}
          />

          <div className="flex-1 min-h-0">
            <ResultsTable
              results={results}
              error={error}
              aiResponse={aiResponse}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
