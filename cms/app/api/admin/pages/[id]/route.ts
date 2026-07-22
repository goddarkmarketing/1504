import { NextResponse } from "next/server";
import { z } from "zod";
import { PublishStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/api-auth";
import { logActivity } from "@/lib/activity";
import { slugify } from "@/lib/slug";

const updateSchema = z.object({
  title: z.string().min(1).optional(),
  slug: z.string().optional(),
  status: z.nativeEnum(PublishStatus).optional(),
  seoTitle: z.string().optional().nullable(),
  seoDescription: z.string().optional().nullable(),
});

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;

  const { id } = await ctx.params;
  const page = await prisma.page.findUnique({
    where: { id },
    include: {
      sections: { orderBy: { sortOrder: "asc" } },
      createdBy: { select: { name: true, email: true } },
      updatedBy: { select: { name: true, email: true } },
    },
  });

  if (!page) return NextResponse.json({ error: "ไม่พบหน้า" }, { status: 404 });
  return NextResponse.json(page);
}

export async function PATCH(req: Request, ctx: Ctx) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;

  const { id } = await ctx.params;
  const parsed = updateSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "ข้อมูลไม่ถูกต้อง" }, { status: 400 });
  }

  const existing = await prisma.page.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "ไม่พบหน้า" }, { status: 404 });

  let slug = existing.slug;
  if (parsed.data.slug) {
    slug = slugify(parsed.data.slug);
    if (!slug) return NextResponse.json({ error: "slug ไม่ถูกต้อง" }, { status: 400 });
    const clash = await prisma.page.findFirst({
      where: { slug, NOT: { id } },
    });
    if (clash) return NextResponse.json({ error: "slug นี้ถูกใช้แล้ว" }, { status: 409 });
  }

  const page = await prisma.page.update({
    where: { id },
    data: {
      title: parsed.data.title,
      slug,
      status: parsed.data.status,
      seoTitle: parsed.data.seoTitle,
      seoDescription: parsed.data.seoDescription,
      updatedById: auth.session.user.id,
    },
  });

  await logActivity({
    userId: auth.session.user.id,
    action: "UPDATE",
    entityType: "Page",
    entityId: page.id,
  });

  return NextResponse.json(page);
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;

  const { id } = await ctx.params;
  const existing = await prisma.page.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "ไม่พบหน้า" }, { status: 404 });

  await prisma.page.delete({ where: { id } });
  await logActivity({
    userId: auth.session.user.id,
    action: "DELETE",
    entityType: "Page",
    entityId: id,
    meta: { slug: existing.slug },
  });

  return NextResponse.json({ ok: true });
}
