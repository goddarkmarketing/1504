import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/api-auth";
import { logActivity } from "@/lib/activity";
import {
  ALLOWED_MIME,
  MAX_UPLOAD_BYTES,
  extensionForMime,
  makeUploadFilename,
  mediaPublicUrl,
  saveUploadFile,
} from "@/lib/uploads";

function withPublicUrl<T extends { url: string }>(item: T): T {
  return { ...item, url: mediaPublicUrl(item.url) };
}

export async function GET() {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;

  const items = await prisma.media.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      createdBy: { select: { name: true } },
      _count: { select: { articleCovers: true } },
    },
  });

  return NextResponse.json(items.map(withPublicUrl));
}

export async function POST(req: Request) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;

  const form = await req.formData();
  const file = form.get("file");
  const alt = String(form.get("alt") || "");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "ไม่พบไฟล์" }, { status: 400 });
  }

  if (!ALLOWED_MIME[file.type]) {
    return NextResponse.json(
      { error: "รองรับเฉพาะ JPG, PNG, WEBP, GIF" },
      { status: 400 }
    );
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: "ไฟล์ใหญ่เกิน 5MB" }, { status: 400 });
  }

  const ext = extensionForMime(file.type);
  if (!ext) {
    return NextResponse.json({ error: "นามสกุลไฟล์ไม่รองรับ" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const filename = makeUploadFilename(ext);
  const url = await saveUploadFile(filename, buffer);

  const media = await prisma.media.create({
    data: {
      filename,
      originalName: file.name,
      mimeType: file.type,
      size: file.size,
      url,
      type: "IMAGE",
      alt: alt || null,
      createdById: auth.session.user.id,
    },
  });

  await logActivity({
    userId: auth.session.user.id,
    action: "UPLOAD",
    entityType: "Media",
    entityId: media.id,
    meta: { filename, size: file.size },
  });

  return NextResponse.json(withPublicUrl(media), { status: 201 });
}
