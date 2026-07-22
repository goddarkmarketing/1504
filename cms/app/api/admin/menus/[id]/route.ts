import { NextResponse } from "next/server";
import { z } from "zod";
import { MenuLocation } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/api-auth";
import { logActivity } from "@/lib/activity";

const schema = z.object({
  label: z.string().min(1).optional(),
  url: z.string().min(1).optional(),
  location: z.nativeEnum(MenuLocation).optional(),
  sortOrder: z.number().int().optional(),
  isVisible: z.boolean().optional(),
  parentId: z.string().optional().nullable(),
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

  const item = await prisma.menuItem.update({ where: { id }, data: parsed.data });
  await logActivity({
    userId: auth.session.user.id,
    action: "UPDATE",
    entityType: "MenuItem",
    entityId: id,
  });
  return NextResponse.json(item);
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;
  const { id } = await ctx.params;
  await prisma.menuItem.delete({ where: { id } });
  await logActivity({
    userId: auth.session.user.id,
    action: "DELETE",
    entityType: "MenuItem",
    entityId: id,
  });
  return NextResponse.json({ ok: true });
}
