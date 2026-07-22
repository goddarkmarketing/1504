import { NextResponse } from "next/server";
import { z } from "zod";
import { SectionType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/api-auth";
import { logActivity } from "@/lib/activity";

const createSchema = z.object({
  type: z.nativeEnum(SectionType).default("CUSTOM"),
  title: z.string().optional().nullable(),
  subtitle: z.string().optional().nullable(),
  body: z.string().optional().nullable(),
  isVisible: z.boolean().optional(),
});

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, ctx: Ctx) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;

  const { id: pageId } = await ctx.params;
  const page = await prisma.page.findUnique({ where: { id: pageId } });
  if (!page) return NextResponse.json({ error: "ไม่พบหน้า" }, { status: 404 });

  const parsed = createSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "ข้อมูลไม่ถูกต้อง" }, { status: 400 });
  }

  const last = await prisma.section.findFirst({
    where: { pageId },
    orderBy: { sortOrder: "desc" },
  });

  const section = await prisma.section.create({
    data: {
      pageId,
      type: parsed.data.type,
      title: parsed.data.title || null,
      subtitle: parsed.data.subtitle || null,
      body: parsed.data.body || null,
      isVisible: parsed.data.isVisible ?? true,
      sortOrder: (last?.sortOrder ?? -1) + 1,
      updatedById: auth.session.user.id,
    },
  });

  await prisma.page.update({
    where: { id: pageId },
    data: { updatedById: auth.session.user.id },
  });

  await logActivity({
    userId: auth.session.user.id,
    action: "CREATE",
    entityType: "Section",
    entityId: section.id,
    meta: { pageId },
  });

  return NextResponse.json(section, { status: 201 });
}
