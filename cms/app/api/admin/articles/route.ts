import { NextResponse } from "next/server";
import { z } from "zod";
import { ArticleKind, PublishStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/api-auth";
import { logActivity } from "@/lib/activity";
import { slugify } from "@/lib/slug";

const createSchema = z.object({
  title: z.string().min(1),
  slug: z.string().optional(),
  excerpt: z.string().optional().nullable(),
  body: z.string().optional().nullable(),
  coverMediaId: z.string().optional().nullable(),
  categoryId: z.string().optional().nullable(),
  kind: z.nativeEnum(ArticleKind).optional(),
  status: z.nativeEnum(PublishStatus).optional(),
  metaTitle: z.string().optional().nullable(),
  metaDescription: z.string().optional().nullable(),
});

export async function GET(req: Request) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(req.url);
  const kindRaw = (searchParams.get("kind") || "").toUpperCase();
  const kind =
    kindRaw === "ARTICLE" || kindRaw === "NEWS"
      ? (kindRaw as ArticleKind)
      : undefined;

  const articles = await prisma.article.findMany({
    where: kind ? { kind } : undefined,
    orderBy: { updatedAt: "desc" },
    include: {
      category: { select: { id: true, name: true } },
      coverMedia: { select: { id: true, url: true, alt: true } },
      author: { select: { name: true } },
    },
  });

  return NextResponse.json(articles);
}

export async function POST(req: Request) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;

  const parsed = createSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "ข้อมูลไม่ถูกต้อง" }, { status: 400 });
  }

  const slug = slugify(parsed.data.slug || parsed.data.title);
  if (!slug) return NextResponse.json({ error: "slug ไม่ถูกต้อง" }, { status: 400 });

  const exists = await prisma.article.findUnique({ where: { slug } });
  if (exists) return NextResponse.json({ error: "slug นี้ถูกใช้แล้ว" }, { status: 409 });

  const status = parsed.data.status || "DRAFT";
  const kind = parsed.data.kind || "ARTICLE";
  const article = await prisma.article.create({
    data: {
      title: parsed.data.title,
      slug,
      excerpt: parsed.data.excerpt || null,
      body: parsed.data.body || null,
      coverMediaId: parsed.data.coverMediaId || null,
      categoryId: parsed.data.categoryId || null,
      kind,
      status,
      metaTitle: parsed.data.metaTitle || null,
      metaDescription: parsed.data.metaDescription || null,
      publishedAt: status === "PUBLISHED" ? new Date() : null,
      authorId: auth.session.user.id,
      updatedById: auth.session.user.id,
    },
  });

  await logActivity({
    userId: auth.session.user.id,
    action: "CREATE",
    entityType: "Article",
    entityId: article.id,
    meta: { slug: article.slug, kind },
  });

  return NextResponse.json(article, { status: 201 });
}
