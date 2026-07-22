import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/api-auth";
import { logActivity } from "@/lib/activity";

const schema = z.object({
  title: z.string().min(1).optional(),
  linkUrl: z.string().optional().nullable(),
  pageSlug: z.string().optional().nullable(),
  mediaId: z.string().optional().nullable(),
  sortOrder: z.number().int().optional(),
  isActive: z.boolean().optional(),
});

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;
  const { id } = await ctx.params;
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "ข้อมูลไม่ถูกต้อง" }, { status: 400 });
  }

  const item = await prisma.banner.update({ where: { id }, data: parsed.data });
  await logActivity({
    userId: auth.session.user.id,
    action: "UPDATE",
    entityType: "Banner",
    entityId: id,
  });
  return NextResponse.json(item);
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;
  const { id } = await ctx.params;
  await prisma.banner.delete({ where: { id } });
  await logActivity({
    userId: auth.session.user.id,
    action: "DELETE",
    entityType: "Banner",
    entityId: id,
  });
  return NextResponse.json({ ok: true });
}
