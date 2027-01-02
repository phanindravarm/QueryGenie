"use client";

import { useCallback, useState } from "react";
import { Upload, Database } from "lucide-react";
import { SQLITE_EXTENSIONS } from "@/lib/constants";

interface DatabaseUploadProps {
  onFileSelected: (file: File) => void;
  loading: boolean;
}

export function DatabaseUpload({ onFileSelected, loading }: DatabaseUploadProps) {
  const [dragOver, setDragOver] = useState(false);

  const validateFile = (file: File): boolean => {
    return SQLITE_EXTENSIONS.some((ext) =>
      file.name.toLowerCase().endsWith(ext)
    );
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file && validateFile(file)) {
        onFileSelected(file);
      }
    },
    [onFileSelected]
  );

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && validateFile(file)) {
      onFileSelected(file);
    }
    e.target.value = "";
  };

  return (
    <div
      className="flex flex-col items-center justify-center h-screen w-full"
      style={{ background: "var(--bg-app)" }}
    >
      {/* Branding */}
      <div className="mb-10 text-center">
        <div className="flex items-center justify-center gap-2.5 mb-3">
          <Database className="size-8" style={{ color: "var(--accent-blue)" }} />
          <h1 className="text-3xl font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>
            Query<span style={{ color: "var(--accent-blue)" }}>Genie</span>
          </h1>
        </div>
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          AI-powered SQL client for SQLite databases
        </p>
      </div>

      {/* Drop zone */}
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className="flex flex-col items-center justify-center gap-5 w-full max-w-md p-10 rounded-xl cursor-pointer transition-all"
        style={{
          background: dragOver ? "rgba(137, 180, 250, 0.08)" : "var(--bg-surface)",
          border: `1.5px dashed ${dragOver ? "var(--accent-blue)" : "var(--border-active)"}`,
        }}
      >
        <div
          className="p-3.5 rounded-xl"
          style={{
            background: dragOver ? "rgba(137, 180, 250, 0.15)" : "var(--bg-hover)",
          }}
        >
          {loading ? (
            <div
              className="size-7 border-2 rounded-full animate-spin"
              style={{ borderColor: "var(--text-muted)", borderTopColor: "var(--accent-blue)" }}
            />
          ) : (
            <Upload className="size-7" style={{ color: "var(--text-secondary)" }} />
          )}
        </div>

        <div className="text-center">
          <p className="text-base font-medium" style={{ color: "var(--text-primary)" }}>
            {loading ? "Loading database..." : "Drop your SQLite database here"}
          </p>
          <p className="text-sm mt-1.5" style={{ color: "var(--text-muted)" }}>
            or click to browse
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs" style={{ color: "var(--text-muted)" }}>
          <Database className="size-3" />
          <span>.db .sqlite .sqlite3 .db3</span>
        </div>

        <input
          type="file"
          accept={SQLITE_EXTENSIONS.join(",")}
          onChange={handleFileInput}
          className="hidden"
        />
      </label>
    </div>
  );
}
