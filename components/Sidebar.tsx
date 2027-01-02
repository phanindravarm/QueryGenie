"use client";

import { useState, useMemo } from "react";
import { ChevronRight, Table2, Key, Type, Upload, Database, Search } from "lucide-react";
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
  const [filter, setFilter] = useState("");
  const [selectedTable, setSelectedTable] = useState<string | null>(null);

  const filteredTables = useMemo(() => {
    if (!filter) return tables;
    const lower = filter.toLowerCase();
    return tables.filter((t) => t.toLowerCase().includes(lower));
  }, [tables, filter]);

  const toggleTable = (table: string) => {
    const isExpanding = !expanded[table];
    setExpanded((prev) => ({ ...prev, [table]: isExpanding }));
    if (isExpanding && !columnsCache[table]) {
      setColumnsCache((prev) => ({ ...prev, [table]: getColumns(table) }));
    }
  };

  const handleTableClick = (table: string) => {
    setSelectedTable(table);
    onTableClick(table);
  };

  return (
    <div className="flex flex-col h-full overflow-hidden" style={{ background: "var(--bg-sidebar)", borderRight: "1px solid var(--border)" }}>
      {/* Connection header */}
      <div
        className="flex items-center justify-between px-3 py-2.5"
        style={{ borderBottom: "1px solid var(--border)" }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Database className="size-3.5 shrink-0" style={{ color: "var(--accent-blue)" }} />
          <span className="text-xs font-medium truncate" style={{ color: "var(--text-secondary)" }}>
            {dbName}
          </span>
        </div>
        <button
          onClick={onChangeDatabase}
          className="p-1 rounded transition-colors"
          style={{ color: "var(--text-muted)" }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-hover)")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          title="Change database"
        >
          <Upload className="size-3" />
        </button>
      </div>

      {/* Search filter */}
      <div className="px-2 py-2" style={{ borderBottom: "1px solid var(--border)" }}>
        <div
          className="flex items-center gap-1.5 px-2 py-1 rounded text-xs"
          style={{ background: "var(--bg-app)", border: "1px solid var(--border)" }}
        >
          <Search className="size-3 shrink-0" style={{ color: "var(--text-muted)" }} />
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter tables..."
            className="bg-transparent outline-none flex-1 text-xs"
            style={{ color: "var(--text-primary)" }}
          />
        </div>
      </div>

      {/* Tables label */}
      <div className="px-3 py-1.5">
        <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
          Tables ({filteredTables.length})
        </span>
      </div>

      {/* Table list */}
      <div className="flex-1 overflow-y-auto min-h-0">
        <div className="px-1 pb-2">
          {filteredTables.map((table) => (
            <div key={table}>
              <div className="flex items-center">
                <button
                  onClick={() => toggleTable(table)}
                  className="flex items-center gap-0.5 p-0.5 transition-colors"
                  style={{ color: "var(--text-muted)" }}
                >
                  <ChevronRight
                    className={`size-3 transition-transform ${expanded[table] ? "rotate-90" : ""}`}
                  />
                </button>
                <button
                  onClick={() => handleTableClick(table)}
                  className="flex items-center gap-1.5 flex-1 px-1.5 py-[3px] rounded text-xs text-left truncate transition-colors"
                  style={{
                    color: selectedTable === table ? "var(--text-primary)" : "var(--text-secondary)",
                    background: selectedTable === table ? "var(--bg-active)" : "transparent",
                  }}
                  onMouseEnter={(e) => {
                    if (selectedTable !== table) e.currentTarget.style.background = "var(--bg-hover)";
                  }}
                  onMouseLeave={(e) => {
                    if (selectedTable !== table) e.currentTarget.style.background = "transparent";
                  }}
                >
                  <Table2 className="size-3 shrink-0" style={{ color: "#F5C542" }}/>
                  {table}
                </button>
              </div>

              {expanded[table] && columnsCache[table] && (
                <div className="ml-4 pl-2" style={{ borderLeft: "1px solid var(--border)" }}>
                  {columnsCache[table].map((col) => (
                    <button
                      key={col.name}
                      onClick={() => onColumnClick(col.name)}
                      className="flex items-center gap-1.5 w-full px-1.5 py-[2px] rounded text-[11px] text-left transition-colors"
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
                      {col.pk ? (
                        <Key className="size-2.5 shrink-0" style={{ color: "var(--accent-yellow)" }} />
                      ) : (
                        <Type className="size-2.5 shrink-0" style={{ color: "var(--text-muted)" }} />
                      )}
                      <span className="truncate">{col.name}</span>
                      <span className="ml-auto text-[10px] shrink-0" style={{ color: "var(--text-muted)", opacity: 0.6 }}>
                        {col.type || "ANY"}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
