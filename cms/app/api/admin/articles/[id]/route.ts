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
  excerpt: z.string().optional().nullable(),
  body: z.string().optional().nullable(),
  coverMediaId: z.string().optional().nullable(),
  categoryId: z.string().optional().nullable(),
  status: z.nativeEnum(PublishStatus).optional(),
  isPinned: z.boolean().optional(),
  pinnedAt: z.string().datetime().optional().nullable(),
  metaTitle: z.string().optional().nullable(),
  metaDescription: z.string().optional().nullable(),
});

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;
  const { id } = await ctx.params;

  const article = await prisma.article.findUnique({
    where: { id },
    include: {
      category: true,
      coverMedia: true,
      author: { select: { name: true, email: true } },
    },
  });
  if (!article) return NextResponse.json({ error: "ไม่พบบทความ" }, { status: 404 });
  return NextResponse.json(article);
}

export async function PATCH(req: Request, ctx: Ctx) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;
  const { id } = await ctx.params;

  const parsed = updateSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "ข้อมูลไม่ถูกต้อง" }, { status: 400 });
  }

  const existing = await prisma.article.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "ไม่พบบทความ" }, { status: 404 });

  let slug = existing.slug;
  if (parsed.data.slug) {
    slug = slugify(parsed.data.slug);
    if (!slug) return NextResponse.json({ error: "slug ไม่ถูกต้อง" }, { status: 400 });
    const clash = await prisma.article.findFirst({ where: { slug, NOT: { id } } });
    if (clash) return NextResponse.json({ error: "slug นี้ถูกใช้แล้ว" }, { status: 409 });
  }

  const status = parsed.data.status ?? existing.status;
  let publishedAt = existing.publishedAt;
  if (status === "PUBLISHED" && !publishedAt) publishedAt = new Date();
  if (status !== "PUBLISHED") publishedAt = status === "DRAFT" ? null : publishedAt;

  let isPinned = existing.isPinned;
  let pinnedAt = existing.pinnedAt;
  if (typeof parsed.data.isPinned === "boolean") {
    isPinned = parsed.data.isPinned;
    if (isPinned) {
      pinnedAt = parsed.data.pinnedAt
        ? new Date(parsed.data.pinnedAt)
        : existing.pinnedAt || new Date();
    } else {
      pinnedAt = null;
    }
  }

  const article = await prisma.article.update({
    where: { id },
    data: {
      title: parsed.data.title,
      slug,
      excerpt: parsed.data.excerpt,
      body: parsed.data.body,
      coverMediaId: parsed.data.coverMediaId,
      categoryId: parsed.data.categoryId,
      status,
      isPinned,
      pinnedAt,
      metaTitle: parsed.data.metaTitle,
      metaDescription: parsed.data.metaDescription,
      publishedAt,
      updatedById: auth.session.user.id,
    },
  });

  await logActivity({
    userId: auth.session.user.id,
    action: "UPDATE",
    entityType: "Article",
    entityId: article.id,
  });

  return NextResponse.json(article);
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;
  const { id } = await ctx.params;

  const existing = await prisma.article.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "ไม่พบบทความ" }, { status: 404 });

  await prisma.article.delete({ where: { id } });
  await logActivity({
    userId: auth.session.user.id,
    action: "DELETE",
    entityType: "Article",
    entityId: id,
    meta: { slug: existing.slug },
  });

  return NextResponse.json({ ok: true });
}
