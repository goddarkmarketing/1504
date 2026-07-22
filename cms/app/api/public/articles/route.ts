import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const limit = Math.min(Number(searchParams.get("limit") || 20), 50);

  const articles = await prisma.article.findMany({
    where: {
      status: "PUBLISHED",
      ...(category
        ? { category: { slug: category } }
        : {}),
    },
    orderBy: [{ publishedAt: "desc" }, { updatedAt: "desc" }],
    take: limit,
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      publishedAt: true,
      updatedAt: true,
      metaTitle: true,
      metaDescription: true,
      category: { select: { name: true, slug: true } },
      coverMedia: { select: { url: true, alt: true } },
      author: { select: { name: true } },
    },
  });

  return NextResponse.json(articles, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
