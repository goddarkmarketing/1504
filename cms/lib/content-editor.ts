import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import {
  articleDetailPreviewUrl,
  newsDetailPreviewUrl,
} from "@/lib/entity-preview";
import type { ArticleKind } from "@prisma/client";

export async function loadContentEditor(id: string, expectedKind: ArticleKind) {
  const article = await prisma.article.findUnique({
    where: { id },
    include: {
      coverMedia: { select: { id: true, url: true, alt: true } },
      category: { select: { slug: true } },
    },
  });

  if (!article || article.kind !== expectedKind) return null;

  const categoryType = expectedKind === "NEWS" ? "NEWS" : "ARTICLE";
  const categories = await prisma.category.findMany({
    where: { type: categoryType },
    orderBy: { name: "asc" },
  });

  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const proto = h.get("x-forwarded-proto") || "http";
  const cmsOrigin = `${proto}://${host}`;
  const newsType =
    article.category?.slug === "news-career" ? "career" : "news";
  const previewUrl =
    expectedKind === "NEWS"
      ? newsDetailPreviewUrl(article.slug, cmsOrigin, newsType)
      : articleDetailPreviewUrl(article.slug, cmsOrigin);

  return { article, categories, previewUrl };
}
