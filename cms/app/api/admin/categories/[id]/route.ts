import { NextResponse } from "next/server";
import { z } from "zod";
import { PlanGroup } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/api-auth";
import { logActivity } from "@/lib/activity";
import { slugify } from "@/lib/slug";

const schema = z.object({
  name: z.string().min(1).optional(),
  slug: z.string().optional(),
  group: z.nativeEnum(PlanGroup).optional().nullable(),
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

  const existing = await prisma.category.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "ไม่พบหมวด" }, { status: 404 });

  const data: { name?: string; slug?: string; group?: PlanGroup | null } = {};
  if (parsed.data.name) data.name = parsed.data.name;
  if (parsed.data.group !== undefined) data.group = parsed.data.group;
  // Only change slug when explicitly sent (avoid renaming slug just because name changed)
  if (parsed.data.slug !== undefined) {
    const slug = slugify(parsed.data.slug);
    if (!slug) return NextResponse.json({ error: "slug ไม่ถูกต้อง" }, { status: 400 });
    const clash = await prisma.category.findFirst({ where: { slug, NOT: { id } } });
    if (clash) return NextResponse.json({ error: "slug นี้ถูกใช้แล้ว" }, { status: 409 });
    data.slug = slug;
  }

  const item = await prisma.category.update({ where: { id }, data });

  // Keep plan.categoryKey in sync when slug changes
  if (data.slug && data.slug !== existing.slug && existing.type === "PLAN") {
    await prisma.plan.updateMany({
      where: { categoryKey: existing.slug },
      data: { categoryKey: data.slug },
    });
  }

  await logActivity({
    userId: auth.session.user.id,
    action: "UPDATE",
    entityType: "Category",
    entityId: id,
  });
  return NextResponse.json(item);
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;
  const { id } = await ctx.params;

  const existing = await prisma.category.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "ไม่พบหมวด" }, { status: 404 });

  if (existing.type === "PLAN") {
    const planCount = await prisma.plan.count({ where: { categoryKey: existing.slug } });
    if (planCount > 0) {
      return NextResponse.json(
        { error: "หมวดนี้ยังมีแผนประกันอยู่ — ย้ายหรือลบแผนก่อน" },
        { status: 400 }
      );
    }
  } else {
    const count = await prisma.article.count({ where: { categoryId: id } });
    if (count > 0) {
      return NextResponse.json(
        { error: "หมวดนี้ยังมีบทความอยู่ — ย้ายหรือลบบทความก่อน" },
        { status: 400 }
      );
    }
  }

  await prisma.category.delete({ where: { id } });
  await logActivity({
    userId: auth.session.user.id,
    action: "DELETE",
    entityType: "Category",
    entityId: id,
  });
  return NextResponse.json({ ok: true });
}
