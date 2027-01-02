"use client";

import { useState } from "react";
import { ChevronRight, Table2, Key, Type, Upload, Database } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import type { ColumnInfo } from "@/lib/db";

interface SidebarProps {
  dbName: string;
  tables: string[];
  getColumns: (table: string) => ColumnInfo[];
  onTableClick: (table: string) => void;
  onColumnClick: (column: string) => void;
  onChangeDatabase: () => void;
}

export function Sidebar({
  dbName,
  tables,
  getColumns,
  onTableClick,
  onColumnClick,
  onChangeDatabase,
}: SidebarProps) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [columnsCache, setColumnsCache] = useState<Record<string, ColumnInfo[]>>({});

  const toggleTable = (table: string) => {
    const isExpanding = !expanded[table];
    setExpanded((prev) => ({ ...prev, [table]: isExpanding }));
    if (isExpanding && !columnsCache[table]) {
      setColumnsCache((prev) => ({ ...prev, [table]: getColumns(table) }));
    }
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950 border-r border-zinc-800">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-zinc-800">
        <div className="flex items-center gap-2 min-w-0">
          <Database className="size-4 text-blue-400 shrink-0" />
          <span className="text-sm font-medium text-zinc-200 truncate">{dbName}</span>
        </div>
        <Button variant="ghost" size="icon-xs" onClick={onChangeDatabase} title="Change database">
          <Upload className="size-3" />
        </Button>
      </div>

      {/* Tables */}
      <div className="px-3 py-2">
        <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
          Tables ({tables.length})
        </span>
      </div>

      <ScrollArea className="flex-1 overflow-auto">
        <div className="px-1 pb-2">
          {tables.map((table) => (
            <div key={table}>
              <div className="flex items-center group">
                <button
                  onClick={() => toggleTable(table)}
                  className="flex items-center gap-1 p-0.5 text-zinc-500 hover:text-zinc-300"
                >
                  <ChevronRight
                    className={`size-3.5 transition-transform ${expanded[table] ? "rotate-90" : ""}`}
                  />
                </button>
                <button
                  onClick={() => onTableClick(table)}
                  className="flex items-center gap-1.5 flex-1 px-1.5 py-1 rounded text-sm text-zinc-300 hover:bg-zinc-800 text-left truncate"
                >
                  <Table2 className="size-3.5 text-amber-500 shrink-0" />
                  {table}
                </button>
              </div>

              {expanded[table] && columnsCache[table] && (
                <div className="ml-5 border-l border-zinc-800 pl-2">
                  {columnsCache[table].map((col) => (
                    <button
                      key={col.name}
                      onClick={() => onColumnClick(col.name)}
                      className="flex items-center gap-1.5 w-full px-1.5 py-0.5 rounded text-xs text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200 text-left"
                    >
                      {col.pk ? (
                        <Key className="size-3 text-yellow-500 shrink-0" />
                      ) : (
                        <Type className="size-3 text-zinc-600 shrink-0" />
                      )}
                      <span className="truncate">{col.name}</span>
                      <span className="ml-auto text-[10px] text-zinc-600 shrink-0">
                        {col.type || "ANY"}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
