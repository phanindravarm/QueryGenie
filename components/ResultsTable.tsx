"use client";

import { Download, TableIcon, AlertCircle, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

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
      <div className="flex items-center gap-2 p-4 m-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
        <AlertCircle className="size-4 shrink-0" />
        <span className="font-mono">{error}</span>
      </div>
    );
  }

  if (!results) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-zinc-600 gap-2">
        <TableIcon className="size-10 stroke-1" />
        <p className="text-sm">Run a query to see results</p>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-zinc-500 gap-2">
        <TableIcon className="size-10 stroke-1" />
        <p className="text-sm">Query returned no results</p>
      </div>
    );
  }

  const columns = Object.keys(results[0]);

  return (
    <div className="flex flex-col h-full">
      {/* AI Response banner */}
      {aiResponse && (
        <div className="px-3 py-2 border-b border-zinc-800 bg-purple-500/5">
          <div className="flex items-start gap-2">
            <Sparkles className="size-3.5 text-purple-400 mt-0.5 shrink-0" />
            <p className="text-xs text-zinc-300 leading-relaxed">{aiResponse}</p>
          </div>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-zinc-800">
        <span className="text-xs text-zinc-500">
          {results.length} row{results.length !== 1 ? "s" : ""}
        </span>
        <Button
          variant="ghost"
          size="xs"
          onClick={() => exportCSV(results)}
          className="gap-1 text-zinc-500 hover:text-zinc-300"
        >
          <Download className="size-3" />
          CSV
        </Button>
      </div>

      {/* Table */}
      <ScrollArea className="flex-1">
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-zinc-900/80 sticky top-0">
                {columns.map((col) => (
                  <th
                    key={col}
                    className="px-3 py-1.5 text-left text-xs font-semibold text-zinc-400 border-b border-zinc-800 whitespace-nowrap"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {results.map((row, i) => (
                <tr
                  key={i}
                  className="border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors"
                >
                  {columns.map((col) => (
                    <td
                      key={col}
                      className="px-3 py-1.5 text-zinc-300 whitespace-nowrap max-w-xs truncate"
                    >
                      {row[col] === null ? (
                        <span className="text-zinc-600 italic">NULL</span>
                      ) : (
                        String(row[col])
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ScrollArea>
    </div>
  );
}
