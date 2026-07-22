import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireApiAdmin } from "@/lib/api-auth";
import { logActivity } from "@/lib/activity";

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.string().email().optional(),
  role: z.nativeEnum(Role).optional(),
  password: z.string().min(8).optional(),
});

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  const auth = await requireApiAdmin();
  if ("error" in auth) return auth.error;
  const { id } = await ctx.params;

  const parsed = updateSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "ข้อมูลไม่ถูกต้อง" }, { status: 400 });
  }

  if (parsed.data.email) {
    const email = parsed.data.email.toLowerCase().trim();
    const clash = await prisma.user.findFirst({ where: { email, NOT: { id } } });
    if (clash) return NextResponse.json({ error: "อีเมลนี้ถูกใช้แล้ว" }, { status: 409 });
    parsed.data.email = email;
  }

  const data: {
    name?: string;
    email?: string;
    role?: Role;
    passwordHash?: string;
  } = {
    name: parsed.data.name,
    email: parsed.data.email,
    role: parsed.data.role,
  };

  if (parsed.data.password) {
    data.passwordHash = await bcrypt.hash(parsed.data.password, 12);
  }

  const user = await prisma.user.update({
    where: { id },
    data,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      updatedAt: true,
    },
  });

  await logActivity({
    userId: auth.session.user.id,
    action: "UPDATE",
    entityType: "User",
    entityId: id,
  });

  return NextResponse.json(user);
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const auth = await requireApiAdmin();
  if ("error" in auth) return auth.error;
  const { id } = await ctx.params;

  if (id === auth.session.user.id) {
    return NextResponse.json({ error: "ไม่สามารถลบบัญชีตัวเองได้" }, { status: 400 });
  }

  const adminCount = await prisma.user.count({ where: { role: "ADMIN" } });
  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) return NextResponse.json({ error: "ไม่พบผู้ใช้" }, { status: 404 });
  if (target.role === "ADMIN" && adminCount <= 1) {
    return NextResponse.json({ error: "ต้องเหลือ Admin อย่างน้อย 1 คน" }, { status: 400 });
  }

  await prisma.user.delete({ where: { id } });
  await logActivity({
    userId: auth.session.user.id,
    action: "DELETE",
    entityType: "User",
    entityId: id,
  });
  return NextResponse.json({ ok: true });
}
