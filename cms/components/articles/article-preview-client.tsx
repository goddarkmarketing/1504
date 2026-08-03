"use client";

import type { Article, Category, Media } from "@prisma/client";
import { EditArticleForm } from "@/components/articles/edit-article-form";
import { EntityPreviewEditor } from "@/components/pages/entity-preview-editor";

const ARTICLE_PARTS = [
  { id: "hero", label: "หัวข้อ / คำโปรย" },
  { id: "cover", label: "ภาพปก" },
  { id: "body", label: "เนื้อหา" },
  { id: "meta", label: "SEO" },
];

type ArticleWithCover = Article & {
  coverMedia?: Pick<Media, "id" | "url" | "alt"> | null;
};

type Props = {
  article: ArticleWithCover;
  categories: Category[];
  previewUrl: string;
  openSiteUrl: string;
  backHref?: string;
  backLabel?: string;
  itemLabel?: string;
};

export function ArticlePreviewClient({
  article,
  categories,
  previewUrl,
  openSiteUrl,
  backHref = "/articles",
  backLabel = "กลับรายการ",
  itemLabel = "บทความ",
}: Props) {
  return (
    <EntityPreviewEditor
      title={article.title}
      subtitle={`/${article.slug}`}
      status={article.status}
      backHref={backHref}
      backLabel={backLabel}
      previewUrl={previewUrl}
      openSiteUrl={openSiteUrl}
      drawerClassName="w-[28rem]"
      previewPadClassName="pr-[28rem]"
      parts={ARTICLE_PARTS}
      defaultOpen
    >
      {({ refreshPreview, activePart, iframeRef, refreshToken, iframeReady }) => (
        <EditArticleForm
          article={article}
          categories={categories}
          compact
          focusPart={activePart}
          onSaved={refreshPreview}
          listHref={backHref}
          itemLabel={itemLabel}
          iframeRef={iframeRef}
          refreshToken={refreshToken}
          iframeReady={iframeReady}
        />
      )}
    </EntityPreviewEditor>
  );
}
