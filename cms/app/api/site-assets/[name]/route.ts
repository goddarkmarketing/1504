import { NextRequest, NextResponse } from "next/server";
import { readFile, stat } from "fs/promises";
import path from "path";

const ASSETS_DIR = path.resolve(process.cwd(), "..", "assets", "images");
const MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

type Ctx = { params: Promise<{ name: string }> };

/** Serve frontend assets/images/* into CMS for media library without duplicating disk. */
export async function GET(_req: NextRequest, ctx: Ctx) {
  const { name } = await ctx.params;
  const safe = path.basename(name);
  if (!safe || safe !== name || name.includes("..")) {
    return NextResponse.json({ error: "Invalid" }, { status: 400 });
  }

  const full = path.join(ASSETS_DIR, safe);
  try {
    const info = await stat(full);
    if (!info.isFile()) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    const data = await readFile(full);
    const mime = MIME[path.extname(safe).toLowerCase()] || "application/octet-stream";
    return new NextResponse(data, {
      headers: {
        "Content-Type": mime,
        "Cache-Control": "public, max-age=86400",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
