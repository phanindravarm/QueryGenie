"use client";

import { useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send, Upload, Database } from "lucide-react";
import { SQLITE_EXTENSIONS } from "@/lib/constants";
import { loadDatabase, extractSchema, executeQuery } from "@/lib/db";
import type { Database as SqlJsDatabase } from "sql.js";

export default function Home() {
  const [question, setQuestion] = useState("");
  const [response, setResponse] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [dbName, setDbName] = useState("");
  const [db, setDb] = useState<SqlJsDatabase | null>(null);
  const [schema, setSchema] = useState("");
  const [queryResults, setQueryResults] = useState<Record<string, unknown>[] | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSend = async () => {
    if (!question.trim() || !db || !schema) return;

    setLoading(true);
    setQueryResults(null);

    try {
      const res = await fetch("/api/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: question, schema }),
      });

      const data = await res.json();
      const reply = data.reply || "";
      setResponse(reply);

      // Extract SQL from code block and execute locally
      const sqlMatch = reply.match(/```sql\n([\s\S]*?)```/);
      if (sqlMatch) {
        try {
          const results = executeQuery(db, sqlMatch[1].trim());
          setQueryResults(results);
        } catch (err) {
          console.error("SQL execution error:", err);
        }
      }
    } catch (error) {
      console.error("Query failed:", error);
      setResponse("Failed to get a response. Please try again.");
    } finally {
      setLoading(false);
      setQuestion("");
    }
  };

  const handleUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    const isValid = SQLITE_EXTENSIONS.some((ext) =>
      selectedFile.name.toLowerCase().endsWith(ext)
    );

    if (!isValid) {
      alert("Please upload a SQLite database file.");
      e.target.value = "";
      return;
    }

    setFile(selectedFile);
  };

  const handleLoadDatabase = async () => {
    if (!file) return;
    setLoading(true);

    try {
      // Close previous database if any
      if (db) db.close();

      const newDb = await loadDatabase(file);
      const dbSchema = extractSchema(newDb);

      setDb(newDb);
      setSchema(dbSchema);
      setDbName(file.name);
      setResponse(`Database "${file.name}" loaded successfully.`);
      setFile(null);
      setQueryResults(null);
    } catch (error) {
      console.error("Failed to load database:", error);
      setResponse("Failed to load database. Please check the file and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>

      {dbName && (
        <div className="flex gap-2 items-center">
          <Database />
          <span>{dbName}</span>
        </div>
      )}

      <div className="flex gap-2">
        <Input
          type="text"
          placeholder={dbName ? "Ask your question..." : "Load a database first..."}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSend();
          }}
          disabled={!dbName || loading}
        />

        <Button onClick={handleSend} disabled={!dbName || loading}>
          <Send />
        </Button>
      </div>

      <div>
        <input
          type="file"
          ref={fileInputRef}
          accept={SQLITE_EXTENSIONS.join(",")}
          onChange={handleFileChange}
          className="hidden"
        />

        <Button onClick={handleUpload} variant="outline">
          <Upload />
          Choose Database
        </Button>

        {file && (
          <div>
            <Database />
            <span>{file.name}</span>
            <Button onClick={handleLoadDatabase} disabled={loading}>
              {loading ? "Loading..." : "Load"}
            </Button>
          </div>
        )}
      </div>

      {response && (
        <div>
          <h2>AI Response:</h2>
          <p>{response}</p>
        </div>
      )}

      {queryResults && queryResults.length > 0 && (
        <div>
          <h2>Query Results:</h2>
          <table className="border-collapse border border-gray-300 w-full text-sm">
            <thead>
              <tr>
                {Object.keys(queryResults[0]).map((col) => (
                  <th key={col} className="border border-gray-300 px-2 py-1 text-left">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {queryResults.map((row, i) => (
                <tr key={i}>
                  {Object.values(row).map((val, j) => (
                    <td key={j} className="border border-gray-300 px-2 py-1">
                      {String(val ?? "")}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
}
