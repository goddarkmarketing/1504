import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/api-auth";
import { logActivity } from "@/lib/activity";
import { deleteUploadFile } from "@/lib/uploads";

const updateSchema = z.object({
  alt: z.string().optional().nullable(),
});

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;
  const { id } = await ctx.params;

  const parsed = updateSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "ข้อมูลไม่ถูกต้อง" }, { status: 400 });
  }

  const media = await prisma.media.update({
    where: { id },
    data: { alt: parsed.data.alt },
  });

  await logActivity({
    userId: auth.session.user.id,
    action: "UPDATE",
    entityType: "Media",
    entityId: id,
  });

  return NextResponse.json(media);
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;
  const { id } = await ctx.params;

  const media = await prisma.media.findUnique({
    where: { id },
    include: { _count: { select: { articleCovers: true } } },
  });
  if (!media) return NextResponse.json({ error: "ไม่พบไฟล์" }, { status: 404 });

  if (media._count.articleCovers > 0) {
    return NextResponse.json(
      { error: "ไฟล์ถูกใช้เป็นปกบทความอยู่ — ถอดออกจากบทความก่อน" },
      { status: 400 }
    );
  }

  await prisma.media.delete({ where: { id } });
  await deleteUploadFile(media.url);

  await logActivity({
    userId: auth.session.user.id,
    action: "DELETE",
    entityType: "Media",
    entityId: id,
    meta: { filename: media.filename },
  });

  return NextResponse.json({ ok: true });
}
