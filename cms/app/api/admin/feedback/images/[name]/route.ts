import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { requireApiSession } from "@/lib/api-auth";
import { feedbackImagesDir } from "@/lib/feedback";

type Params = { params: Promise<{ name: string }> };

export async function GET(_req: Request, { params }: Params) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;

  const { name } = await params;
  if (!/^FB-\d+\.png$/i.test(name)) {
    return NextResponse.json({ error: "ไฟล์ไม่ถูกต้อง" }, { status: 400 });
  }

  try {
    const buf = await fs.readFile(path.join(feedbackImagesDir(), name));
    return new NextResponse(new Uint8Array(buf), {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "private, max-age=60",
      },
    });
  } catch {
    return NextResponse.json({ error: "ไม่พบไฟล์" }, { status: 404 });
  }
}
