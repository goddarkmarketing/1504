import { NextResponse } from "next/server";
import { z } from "zod";
import { SectionType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/api-auth";
import { logActivity } from "@/lib/activity";

const updateSchema = z.object({
  type: z.nativeEnum(SectionType).optional(),
  title: z.string().optional().nullable(),
  subtitle: z.string().optional().nullable(),
  body: z.string().optional().nullable(),
  settings: z.any().optional().nullable(),
  isVisible: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
});

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;

  const { id } = await ctx.params;
  const section = await prisma.section.findUnique({ where: { id } });
  if (!section) return NextResponse.json({ error: "ไม่พบ section" }, { status: 404 });

  return NextResponse.json(section);
}

export async function PATCH(req: Request, ctx: Ctx) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;

  const { id } = await ctx.params;
  const parsed = updateSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "ข้อมูลไม่ถูกต้อง" }, { status: 400 });
  }

  const existing = await prisma.section.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "ไม่พบ section" }, { status: 404 });

  const section = await prisma.section.update({
    where: { id },
    data: {
      ...parsed.data,
      updatedById: auth.session.user.id,
    },
  });

  await prisma.page.update({
    where: { id: existing.pageId },
    data: { updatedById: auth.session.user.id },
  });

  await logActivity({
    userId: auth.session.user.id,
    action: "UPDATE",
    entityType: "Section",
    entityId: section.id,
  });

  return NextResponse.json(section);
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;

  const { id } = await ctx.params;
  const existing = await prisma.section.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "ไม่พบ section" }, { status: 404 });

  await prisma.section.delete({ where: { id } });
  await prisma.page.update({
    where: { id: existing.pageId },
    data: { updatedById: auth.session.user.id },
  });

  await logActivity({
    userId: auth.session.user.id,
    action: "DELETE",
    entityType: "Section",
    entityId: id,
  });

  return NextResponse.json({ ok: true });
}
