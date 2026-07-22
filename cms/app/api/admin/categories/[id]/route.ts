import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/api-auth";
import { logActivity } from "@/lib/activity";
import { slugify } from "@/lib/slug";

const schema = z.object({
  name: z.string().min(1).optional(),
  slug: z.string().optional(),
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

  const data: { name?: string; slug?: string } = {};
  if (parsed.data.name) data.name = parsed.data.name;
  if (parsed.data.slug || parsed.data.name) {
    const slug = slugify(parsed.data.slug || parsed.data.name || "");
    if (!slug) return NextResponse.json({ error: "slug ไม่ถูกต้อง" }, { status: 400 });
    const clash = await prisma.category.findFirst({ where: { slug, NOT: { id } } });
    if (clash) return NextResponse.json({ error: "slug นี้ถูกใช้แล้ว" }, { status: 409 });
    data.slug = slug;
  }

  const item = await prisma.category.update({ where: { id }, data });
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

  const count = await prisma.article.count({ where: { categoryId: id } });
  if (count > 0) {
    return NextResponse.json(
      { error: "หมวดนี้ยังมีบทความอยู่ — ย้ายหรือลบบทความก่อน" },
      { status: 400 }
    );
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
