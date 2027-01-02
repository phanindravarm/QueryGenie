"use client";

import { useState, useRef, useCallback, useMemo } from "react";
import { Play, Sparkles, Code, Loader2, Trash2 } from "lucide-react";

interface QueryEditorProps {
  onRunQuery: (sql: string) => void;
  onAskAI: (question: string) => void;
  loading: boolean;
  aiLoading: boolean;
  editorRef: React.RefObject<{ insertText: (text: string) => void; setSql: (sql: string) => void } | null>;
}

export function QueryEditor({ onRunQuery, onAskAI, loading, aiLoading, editorRef }: QueryEditorProps) {
  const [sql, setSql] = useState("");
  const [aiQuestion, setAiQuestion] = useState("");
  const [mode, setMode] = useState<"sql" | "ai">("sql");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const lineCount = useMemo(() => {
    return Math.max(sql.split("\n").length, 5);
  }, [sql]);

  const lineNumbers = useMemo(() => {
    return Array.from({ length: lineCount }, (_, i) => i + 1);
  }, [lineCount]);

  if (editorRef) {
    editorRef.current = {
      insertText: (text: string) => {
        if (mode !== "sql") setMode("sql");
        const textarea = textareaRef.current;
        if (textarea) {
          const start = textarea.selectionStart;
          const end = textarea.selectionEnd;
          const newValue = sql.slice(0, start) + text + sql.slice(end);
          setSql(newValue);
          requestAnimationFrame(() => {
            textarea.focus();
            textarea.selectionStart = textarea.selectionEnd = start + text.length;
          });
        } else {
          setSql((prev) => prev + text);
        }
      },
      setSql: (newSql: string) => {
        setMode("sql");
        setSql(newSql);
      },
    };
  }

  const handleRunSQL = useCallback(() => {
    if (sql.trim()) onRunQuery(sql.trim());
  }, [sql, onRunQuery]);

  const handleAskAI = useCallback(() => {
    if (aiQuestion.trim()) onAskAI(aiQuestion.trim());
  }, [aiQuestion, onAskAI]);

  const handleSQLKeyDown = (e: React.KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      handleRunSQL();
    }
    if (e.key === "Tab") {
      e.preventDefault();
      const textarea = textareaRef.current;
      if (textarea) {
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const newValue = sql.slice(0, start) + "  " + sql.slice(end);
        setSql(newValue);
        requestAnimationFrame(() => {
          textarea.selectionStart = textarea.selectionEnd = start + 2;
        });
      }
    }
  };

  const handleAIKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleAskAI();
    }
  };

  return (
    <div className="flex flex-col" style={{ borderBottom: "1px solid var(--border)" }}>
      {/* Tab bar */}
      <div
        className="flex items-center gap-0.5 px-2 py-0"
        style={{ background: "var(--bg-sidebar)", borderBottom: "1px solid var(--border)" }}
      >
        <button
          onClick={() => setMode("sql")}
          className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium rounded-t transition-colors"
          style={{
            background: mode === "sql" ? "var(--bg-editor)" : "transparent",
            color: mode === "sql" ? "var(--text-primary)" : "var(--text-muted)",
            borderBottom: mode === "sql" ? "2px solid var(--accent-blue)" : "2px solid transparent",
          }}
        >
          <Code className="size-3" />
          Query 1
        </button>
        <button
          onClick={() => setMode("ai")}
          className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium rounded-t transition-colors"
          style={{
            background: mode === "ai" ? "var(--bg-editor)" : "transparent",
            color: mode === "ai" ? "var(--accent-purple)" : "var(--text-muted)",
            borderBottom: mode === "ai" ? "2px solid var(--accent-purple)" : "2px solid transparent",
          }}
        >
          <Sparkles className="size-3" />
          AI Assistant
        </button>
      </div>

      {mode === "sql" ? (
        <div className="flex flex-col" style={{ background: "var(--bg-editor)" }}>
          {/* Toolbar */}
          <div
            className="flex items-center gap-1 px-2 py-1"
            style={{ borderBottom: "1px solid var(--border)" }}
          >
            <button
              onClick={handleRunSQL}
              disabled={!sql.trim() || loading}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-medium transition-colors disabled:opacity-40"
              style={{
                background: "rgba(166, 227, 161, 0.15)",
                color: "var(--accent-green)",
              }}
            >
              {loading ? (
                <Loader2 className="size-3 animate-spin" />
              ) : (
                <Play className="size-3" />
              )}
              Run
            </button>
            <button
              onClick={() => setSql("")}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-medium transition-colors"
              style={{ color: "var(--text-muted)" }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-hover)")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
            >
              <Trash2 className="size-3" />
              Clear
            </button>
            <span className="ml-auto text-[10px]" style={{ color: "var(--text-muted)" }}>
              {navigator.platform?.includes("Mac") ? "\u2318" : "Ctrl"}+Enter to run
            </span>
          </div>

          {/* Editor with line numbers */}
          <div className="flex h-36">
            {/* Line numbers gutter */}
            <div
              className="flex flex-col items-end pt-2 pb-2 pr-2 pl-2 select-none shrink-0 font-mono text-[12px] leading-[1.5rem]"
              style={{ color: "var(--text-muted)", borderRight: "1px solid var(--border)", background: "rgba(24, 24, 37, 0.5)" }}
            >
              {lineNumbers.map((n) => (
                <span key={n} className="h-[1.5rem]">{n}</span>
              ))}
            </div>
            {/* Textarea */}
            <textarea
              ref={textareaRef}
              value={sql}
              onChange={(e) => setSql(e.target.value)}
              onKeyDown={handleSQLKeyDown}
              placeholder="SELECT * FROM table_name LIMIT 100"
              spellCheck={false}
              className="w-full py-2 px-3 bg-transparent text-[13px] font-mono resize-none outline-none leading-[1.5rem]"
              style={{ color: "var(--text-primary)", caretColor: "var(--accent-blue)" }}
            />
          </div>
        </div>
      ) : (
        <div className="flex flex-col" style={{ background: "var(--bg-editor)" }}>
          {/* AI toolbar */}
          <div
            className="flex items-center gap-1 px-2 py-1"
            style={{ borderBottom: "1px solid var(--border)" }}
          >
            <button
              onClick={handleAskAI}
              disabled={!aiQuestion.trim() || aiLoading}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-medium transition-colors disabled:opacity-40"
              style={{
                background: "rgba(203, 166, 247, 0.15)",
                color: "var(--accent-purple)",
              }}
            >
              {aiLoading ? (
                <Loader2 className="size-3 animate-spin" />
              ) : (
                <Sparkles className="size-3" />
              )}
              Ask AI
            </button>
            <span className="ml-auto text-[10px]" style={{ color: "var(--text-muted)" }}>
              Enter to send
            </span>
          </div>

          <textarea
            value={aiQuestion}
            onChange={(e) => setAiQuestion(e.target.value)}
            onKeyDown={handleAIKeyDown}
            placeholder="Ask in plain English... e.g. 'Show me all employees with salary above 50000'"
            className="w-full h-36 py-2 px-3 bg-transparent text-[13px] resize-none outline-none"
            style={{ color: "var(--text-primary)", caretColor: "var(--accent-purple)" }}
          />
        </div>
      )}
    </div>
  );
}
