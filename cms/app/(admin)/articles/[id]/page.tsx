import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ArticlePreviewClient } from "@/components/articles/article-preview-client";
import { loadContentEditor } from "@/lib/content-editor";
import { stripPreviewParams } from "@/lib/entity-preview";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const article = await prisma.article.findUnique({
    where: { id },
    select: { title: true, kind: true },
  });
  return {
    title:
      article?.kind === "ARTICLE"
        ? `แก้ไข: ${article.title}`
        : "แก้ไขบทความ",
  };
}

export default async function EditArticlePage({ params }: Props) {
  const { id } = await params;
  const data = await loadContentEditor(id, "ARTICLE");
  if (!data) notFound();

  return (
    <ArticlePreviewClient
      article={data.article}
      categories={data.categories}
      previewUrl={data.previewUrl}
      openSiteUrl={stripPreviewParams(data.previewUrl)}
      backHref="/articles"
      backLabel="กลับรายการบทความ"
      itemLabel="บทความ"
    />
  );
}
