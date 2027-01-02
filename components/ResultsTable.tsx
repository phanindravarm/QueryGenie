"use client";

import { Download, TableIcon, AlertCircle, Sparkles } from "lucide-react";

interface ResultsTableProps {
  results: Record<string, unknown>[] | null;
  error: string | null;
  aiResponse: string | null;
}

function exportCSV(results: Record<string, unknown>[]) {
  if (!results.length) return;
  const columns = Object.keys(results[0]);
  const csv = [
    columns.join(","),
    ...results.map((row) =>
      columns
        .map((col) => {
          const val = String(row[col] ?? "");
          return val.includes(",") || val.includes('"') || val.includes("\n")
            ? `"${val.replace(/"/g, '""')}"`
            : val;
        })
        .join(",")
    ),
  ].join("\n");

  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "query-results.csv";
  a.click();
  URL.revokeObjectURL(url);
}

export function ResultsTable({ results, error, aiResponse }: ResultsTableProps) {
  if (error) {
    return (
      <div
        className="flex items-center gap-2 p-3 m-3 rounded text-sm"
        style={{
          background: "rgba(243, 139, 168, 0.08)",
          border: "1px solid rgba(243, 139, 168, 0.2)",
          color: "var(--accent-red)",
        }}
      >
        <AlertCircle className="size-4 shrink-0" />
        <span className="font-mono text-xs">{error}</span>
      </div>
    );
  }

  if (!results) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-2" style={{ color: "var(--text-muted)" }}>
        <TableIcon className="size-10 stroke-1" />
        <p className="text-sm">Run a query to see results</p>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-2" style={{ color: "var(--text-muted)" }}>
        <TableIcon className="size-10 stroke-1" />
        <p className="text-sm">Query returned no results</p>
      </div>
    );
  }

  const columns = Object.keys(results[0]);

  return (
    <div className="flex flex-col h-full" style={{ background: "var(--bg-app)" }}>
      {/* AI Response banner */}
      {aiResponse && (
        <div
          className="px-3 py-2"
          style={{
            borderBottom: "1px solid var(--border)",
            background: "rgba(203, 166, 247, 0.05)",
          }}
        >
          <div className="flex items-start gap-2">
            <Sparkles className="size-3.5 mt-0.5 shrink-0" style={{ color: "var(--accent-purple)" }} />
            <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>{aiResponse}</p>
          </div>
        </div>
      )}

      {/* Results toolbar */}
      <div
        className="flex items-center justify-between px-3 py-1"
        style={{ borderBottom: "1px solid var(--border)", background: "var(--bg-surface)" }}
      >
        <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
          {results.length} row{results.length !== 1 ? "s" : ""}
        </span>
        <button
          onClick={() => exportCSV(results)}
          className="flex items-center gap-1 px-2 py-0.5 rounded text-[11px] transition-colors"
          style={{ color: "var(--text-muted)" }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "var(--bg-hover)";
            e.currentTarget.style.color = "var(--text-secondary)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "var(--text-muted)";
          }}
        >
          <Download className="size-3" />
          Export CSV
        </button>
      </div>

      {/* Spreadsheet grid */}
      <div className="flex-1 overflow-auto min-h-0">
          <table className="w-full text-[12px] border-collapse grid-table font-mono">
            <thead>
              <tr style={{ background: "var(--bg-surface)" }} className="sticky top-0 z-10">
                <th
                  className="px-3 py-1.5 text-center font-medium whitespace-nowrap"
                  style={{
                    color: "var(--text-muted)",
                    borderBottom: "1px solid var(--border)",
                    borderRight: "1px solid var(--border)",
                    width: "3rem",
                    minWidth: "3rem",
                    fontSize: "10px",
                    background: "var(--bg-surface)",
                  }}
                >
                  #
                </th>
                {columns.map((col) => (
                  <th
                    key={col}
                    className="px-3 py-1.5 text-left text-[11px] font-semibold whitespace-nowrap"
                    style={{
                      color: "var(--text-secondary)",
                      borderBottom: "1px solid var(--border)",
                      borderRight: "1px solid var(--border)",
                      background: "var(--bg-surface)",
                    }}
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {results.map((row, i) => (
                <tr key={i}>
                  <td
                    className="px-2 py-1 text-center whitespace-nowrap"
                    style={{
                      color: "var(--text-muted)",
                      borderBottom: "1px solid var(--border)",
                      borderRight: "1px solid var(--border)",
                      fontSize: "10px",
                      background: i % 2 === 0 ? "transparent" : "rgba(17, 17, 24, 0.7)",
                    }}
                  >
                    {i + 1}
                  </td>
                  {columns.map((col) => (
                    <td
                      key={col}
                      className="px-3 py-1 whitespace-nowrap max-w-xs truncate"
                      style={{
                        color: row[col] === null ? "var(--text-muted)" : "var(--text-primary)",
                        fontStyle: row[col] === null ? "italic" : "normal",
                        borderBottom: "1px solid var(--border)",
                        borderRight: "1px solid var(--border)",
                      }}
                    >
                      {row[col] === null ? "NULL" : String(row[col])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
      </div>
    </div>
  );
}
