import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/api-auth";
import { logActivity } from "@/lib/activity";

const schema = z.object({
  key: z.string().min(1).optional(),
  label: z.string().optional().nullable(),
  value: z.string().min(1).optional(),
  isPublic: z.boolean().optional(),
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

  if (parsed.data.key) {
    const clash = await prisma.contactInfo.findFirst({
      where: { key: parsed.data.key, NOT: { id } },
    });
    if (clash) return NextResponse.json({ error: "key นี้ถูกใช้แล้ว" }, { status: 409 });
  }

  const item = await prisma.contactInfo.update({ where: { id }, data: parsed.data });
  await logActivity({
    userId: auth.session.user.id,
    action: "UPDATE",
    entityType: "ContactInfo",
    entityId: id,
  });
  return NextResponse.json(item);
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;
  const { id } = await ctx.params;
  await prisma.contactInfo.delete({ where: { id } });
  await logActivity({
    userId: auth.session.user.id,
    action: "DELETE",
    entityType: "ContactInfo",
    entityId: id,
  });
  return NextResponse.json({ ok: true });
}
