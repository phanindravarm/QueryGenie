"use client";

import { useState, useRef, useCallback } from "react";
import { Play, Sparkles, Code, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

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
    // Tab inserts spaces instead of moving focus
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
    <div className="flex flex-col border-b border-zinc-800 bg-zinc-950">
      {/* Tabs */}
      <div className="flex items-center gap-0 border-b border-zinc-800 px-2">
        <button
          onClick={() => setMode("sql")}
          className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 transition-colors ${
            mode === "sql"
              ? "border-blue-500 text-blue-400"
              : "border-transparent text-zinc-500 hover:text-zinc-300"
          }`}
        >
          <Code className="size-3" />
          SQL
        </button>
        <button
          onClick={() => setMode("ai")}
          className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 transition-colors ${
            mode === "ai"
              ? "border-purple-500 text-purple-400"
              : "border-transparent text-zinc-500 hover:text-zinc-300"
          }`}
        >
          <Sparkles className="size-3" />
          AI Assistant
        </button>
      </div>

      {/* Editor area */}
      {mode === "sql" ? (
        <div className="flex flex-col">
          <textarea
            ref={textareaRef}
            value={sql}
            onChange={(e) => setSql(e.target.value)}
            onKeyDown={handleSQLKeyDown}
            placeholder="SELECT * FROM table_name LIMIT 100"
            spellCheck={false}
            className="w-full h-32 p-3 bg-transparent text-sm text-zinc-100 font-mono resize-none outline-none placeholder:text-zinc-700"
          />
          <div className="flex items-center justify-between px-3 py-1.5 border-t border-zinc-800/50">
            <span className="text-[11px] text-zinc-600">
              Ctrl+Enter to run
            </span>
            <Button
              onClick={handleRunSQL}
              disabled={!sql.trim() || loading}
              size="sm"
              className="gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white border-0"
            >
              {loading ? (
                <Loader2 className="size-3 animate-spin" />
              ) : (
                <Play className="size-3" />
              )}
              Run
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col">
          <textarea
            value={aiQuestion}
            onChange={(e) => setAiQuestion(e.target.value)}
            onKeyDown={handleAIKeyDown}
            placeholder="Ask in plain English... e.g. 'Show me all employees with salary above 50000'"
            className="w-full h-32 p-3 bg-transparent text-sm text-zinc-100 resize-none outline-none placeholder:text-zinc-700"
          />
          <div className="flex items-center justify-between px-3 py-1.5 border-t border-zinc-800/50">
            <span className="text-[11px] text-zinc-600">
              Enter to send
            </span>
            <Button
              onClick={handleAskAI}
              disabled={!aiQuestion.trim() || aiLoading}
              size="sm"
              className="gap-1.5 bg-purple-600 hover:bg-purple-500 text-white border-0"
            >
              {aiLoading ? (
                <Loader2 className="size-3 animate-spin" />
              ) : (
                <Sparkles className="size-3" />
              )}
              Ask AI
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
