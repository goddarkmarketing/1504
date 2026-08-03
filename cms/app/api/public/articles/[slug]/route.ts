import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { mediaPublicUrl } from "@/lib/uploads";

type Ctx = { params: Promise<{ slug: string }> };

export async function GET(req: Request, ctx: Ctx) {
  const { slug } = await ctx.params;
  const { searchParams } = new URL(req.url);
  const preview = searchParams.get("cms_preview") === "1";

  const article = await prisma.article.findFirst({
    where: {
      slug,
      ...(preview ? {} : { status: "PUBLISHED" }),
    },
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      body: true,
      kind: true,
      status: true,
      publishedAt: true,
      updatedAt: true,
      metaTitle: true,
      metaDescription: true,
      category: { select: { name: true, slug: true } },
      coverMedia: { select: { url: true, alt: true, width: true, height: true } },
      author: { select: { name: true } },
    },
  });

  if (!article) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const payload = {
    ...article,
    coverMedia: article.coverMedia
      ? { ...article.coverMedia, url: mediaPublicUrl(article.coverMedia.url) }
      : null,
  };

  return NextResponse.json(payload, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": preview
        ? "no-store"
        : "private, no-cache, must-revalidate",
    },
  });
}
