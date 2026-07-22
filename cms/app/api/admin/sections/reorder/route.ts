import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/api-auth";
import { logActivity } from "@/lib/activity";

const schema = z.object({
  pageId: z.string().min(1),
  orderedIds: z.array(z.string()).min(1),
});

export async function POST(req: Request) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "ข้อมูลไม่ถูกต้อง" }, { status: 400 });
  }

  const { pageId, orderedIds } = parsed.data;
  const page = await prisma.page.findUnique({ where: { id: pageId } });
  if (!page) return NextResponse.json({ error: "ไม่พบหน้า" }, { status: 404 });

  await prisma.$transaction(
    orderedIds.map((id, index) =>
      prisma.section.updateMany({
        where: { id, pageId },
        data: { sortOrder: index, updatedById: auth.session.user.id },
      })
    )
  );

  await prisma.page.update({
    where: { id: pageId },
    data: { updatedById: auth.session.user.id },
  });

  await logActivity({
    userId: auth.session.user.id,
    action: "REORDER",
    entityType: "Section",
    entityId: pageId,
  });

  return NextResponse.json({ ok: true });
}
