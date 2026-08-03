import { NextResponse } from "next/server";
import path from "path";
import { readUploadFile } from "@/lib/uploads";

type Ctx = { params: Promise<{ filename: string }> };

const MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

/**
 * Serve uploaded files via Node (works when Plesk Document Root is `.next/static`
 * and cannot serve `public/uploads` directly).
 */
export async function GET(_req: Request, ctx: Ctx) {
  const { filename: raw } = await ctx.params;
  const filename = path.basename(decodeURIComponent(raw || ""));
  if (!filename) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const data = await readUploadFile(filename);
    const ext = path.extname(filename).toLowerCase();
    const contentType = MIME[ext] || "application/octet-stream";
    return new NextResponse(new Uint8Array(data), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
        "Access-Control-Allow-Origin": "*",
        "Cross-Origin-Resource-Policy": "cross-origin",
      },
    });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
