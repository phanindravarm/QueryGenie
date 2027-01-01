"use client";

import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send, Upload, Database } from "lucide-react";
import { SQLITE_EXTENSIONS } from "@/lib/constants";

export default function Home() {
  const [question, setQuestion] = useState("")
  const [response, setResponse] = useState("")
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [databases, setDatabases] = useState<string[]>([])
  const [selectedDb, setSelectedDb] = useState("")

  const fileInputRef = useRef<HTMLInputElement>(null)

  const fetchDatabases = async () => {
    try {
      const res = await fetch("/api/databases");
      const data = await res.json();
      setDatabases(data.databases ?? []);
    } catch (error) {
      console.error("Failed to fetch databases:", error);
    }
  };

  useEffect(() => {
    fetchDatabases();
  }, []);

  const handleSend = async () => {
    if (!question.trim() || !selectedDb) return

    const response = await fetch("/api/query", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: question,
        database: selectedDb,
      }),
    })

    const data = await response.json()
    setResponse(data.reply)
    setQuestion("")
  };

  const handleUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]

    if (!selectedFile) return;

    const isValid = SQLITE_EXTENSIONS.some((ext) =>
      selectedFile.name.toLowerCase().endsWith(ext)
    );

    if (!isValid) {
      alert("Please upload a SQLite database file.")
      e.target.value = ""
      return;
    }

    setFile(selectedFile)
  };

  const uploadDatabase = async () => {
    if (!file) return;
    setUploading(true);
    try {
  const formData = new FormData();
  formData.append("database", file);

  const res = await fetch("/api/upload", {
    method: "POST",
    body: formData,
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error);
  }

  setResponse(data.reply);
      setFile(null);
      await fetchDatabases();
    } catch (error) {
      console.error("Upload failed:", error);
      setResponse("Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>

      <div className="flex gap-2">
        <select
          value={selectedDb}
          onChange={(e) => setSelectedDb(e.target.value)}
          className="border rounded-md px-3 py-2 text-sm"
        >
          <option value="">Select a database</option>
          {databases.map((db) => (
            <option key={db} value={db}>{db}</option>
          ))}
        </select>
      </div>

      <div className="flex gap-2">
        <Input
          type="text"
          placeholder={selectedDb ? "Ask your question..." : "Select a database first..."}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSend();
          }}
          disabled={!selectedDb}
        />

        <Button onClick={handleSend} disabled={!selectedDb}>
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
          <Upload/>
          Choose Database
        </Button>

        {file && (
          <div >
            <Database/>

            <span>{file.name}</span>

            <Button
              onClick={uploadDatabase}
              disabled={uploading}
            >
              {uploading ? "Uploading..." : "Upload"}
            </Button>
          </div>
        )}

      </div>

      {response && (
        <div>
          <h2 >AI Response:</h2>
          <p>{response}</p>
        </div>
      )}

    </div>
  );
}
