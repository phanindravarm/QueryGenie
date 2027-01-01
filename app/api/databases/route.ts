import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { SQLITE_EXTENSIONS } from "@/lib/constants";

export async function GET() {
  try {
    const uploadsDir = path.resolve(process.cwd(), "uploads");

    if (!fs.existsSync(uploadsDir)) {
      return NextResponse.json({ databases: [] });
    }

    const files = fs.readdirSync(uploadsDir);
    const databases = files.filter((file) =>
      SQLITE_EXTENSIONS.some((ext) => file.toLowerCase().endsWith(ext))
    );

    return NextResponse.json({ databases });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to list databases" },
      { status: 500 }
    );
  }
}
