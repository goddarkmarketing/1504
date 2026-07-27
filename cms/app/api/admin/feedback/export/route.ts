import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import JSZip from "jszip";
import { requireApiSession } from "@/lib/api-auth";
import {
  buildFeedbackMarkdown,
  feedbackImagesDir,
  readFeedbackList,
  writeFeedbackMarkdown,
} from "@/lib/feedback";

export async function GET(req: Request) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;

  const url = new URL(req.url);
  const format = (url.searchParams.get("format") || "json").toLowerCase();
  const items = await readFeedbackList();
  await writeFeedbackMarkdown(items);

  if (format === "json") {
    return new NextResponse(JSON.stringify(items, null, 2), {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": 'attachment; filename="feedback.json"',
      },
    });
  }

  if (format === "md" || format === "markdown") {
    const md = buildFeedbackMarkdown(items);
    return new NextResponse(md, {
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Content-Disposition": 'attachment; filename="FEEDBACK.md"',
      },
    });
  }

  if (format === "images" || format === "zip" || format === "package") {
    const zip = new JSZip();
    const folder = zip.folder("feedback");
    if (!folder) {
      return NextResponse.json({ error: "สร้าง zip ไม่สำเร็จ" }, { status: 500 });
    }

    folder.file("feedback.json", JSON.stringify(items, null, 2));
    folder.file("FEEDBACK.md", buildFeedbackMarkdown(items));
    const images = folder.folder("images");

    if (images) {
      for (const item of items) {
        if (!item.screenshot) continue;
        const file = path.basename(item.screenshot);
        try {
          const buf = await fs.readFile(path.join(feedbackImagesDir(), file));
          images.file(file, buf);
        } catch {
          /* skip missing */
        }
      }
    }

    const content = await zip.generateAsync({ type: "nodebuffer" });
    const filename =
      format === "images" ? "feedback-images.zip" : "feedback-package.zip";

    return new NextResponse(new Uint8Array(content), {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  }

  return NextResponse.json({ error: "format ไม่รองรับ" }, { status: 400 });
}
