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
    <div className="flex items-center justify-center h-full w-full bg-zinc-950">
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`
          flex flex-col items-center justify-center gap-4 w-full max-w-lg p-12
          border-2 border-dashed rounded-2xl cursor-pointer transition-all
          ${dragOver
            ? "border-blue-500 bg-blue-500/10"
            : "border-zinc-700 hover:border-zinc-500 bg-zinc-900/50"
          }
          ${loading ? "pointer-events-none opacity-60" : ""}
        `}
      >
        <div className={`p-4 rounded-full ${dragOver ? "bg-blue-500/20" : "bg-zinc-800"}`}>
          {loading ? (
            <div className="size-8 border-2 border-zinc-500 border-t-blue-500 rounded-full animate-spin" />
          ) : (
            <Upload className="size-8 text-zinc-400" />
          )}
        </div>

        <div className="text-center">
          <p className="text-lg font-medium text-zinc-200">
            {loading ? "Loading database..." : "Drop your SQLite database here"}
          </p>
          <p className="text-sm text-zinc-500 mt-1">
            or click to browse
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-zinc-600">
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
