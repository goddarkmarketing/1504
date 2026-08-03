import { NextResponse } from "next/server";
import { ArticleKind } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { mediaPublicUrl } from "@/lib/uploads";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const kindRaw = (searchParams.get("kind") || "ARTICLE").toUpperCase();
  const kind =
    kindRaw === "NEWS" ? ArticleKind.NEWS : ArticleKind.ARTICLE;
  const limit = Math.min(Number(searchParams.get("limit") || 20), 50);

  const articles = await prisma.article.findMany({
    where: {
      status: "PUBLISHED",
      kind,
      ...(category
        ? { category: { slug: category } }
        : {}),
    },
    orderBy: [
      { isPinned: "desc" },
      { pinnedAt: "desc" },
      { publishedAt: "desc" },
      { updatedAt: "desc" },
    ],
    take: limit,
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      kind: true,
      isPinned: true,
      pinnedAt: true,
      publishedAt: true,
      updatedAt: true,
      metaTitle: true,
      metaDescription: true,
      category: { select: { name: true, slug: true } },
      coverMedia: { select: { url: true, alt: true } },
      author: { select: { name: true } },
    },
  });

  const payload = articles.map((article) => ({
    ...article,
    coverMedia: article.coverMedia
      ? { ...article.coverMedia, url: mediaPublicUrl(article.coverMedia.url) }
      : null,
  }));

  return NextResponse.json(payload, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "private, no-cache, must-revalidate",
    },
  });
}
