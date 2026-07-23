"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Article, Category, Media, PublishStatus } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MediaPicker } from "@/components/media/media-picker";
import { RichTextEditor } from "@/components/articles/rich-text-editor";
import { SeoScorePanel } from "@/components/articles/seo-score-panel";
import { publishStatusOptions } from "@/lib/constants";
import { cn } from "@/lib/utils";

type ArticleWithCover = Article & {
  coverMedia?: Pick<Media, "id" | "url" | "alt"> | null;
};

function CharHint({
  value,
  min,
  idealMax,
  hardMax,
}: {
  value: string;
  min: number;
  idealMax: number;
  hardMax?: number;
}) {
  const len = value.length;
  const ok = len >= min && len <= idealMax;
  return (
    <span
      className={cn(
        "text-[10px]",
        ok ? "text-emerald-600" : len === 0 ? "text-slate-400" : "text-amber-600"
      )}
    >
      {len}
      {hardMax ? `/${hardMax}` : ""} ตัวอักษร
      {!ok && len > 0 ? ` · แนะนำ ${min}–${idealMax}` : ""}
    </span>
  );
}

export function EditArticleForm({
  article,
  categories,
  onSaved,
  compact,
  focusPart,
  listHref = "/articles",
  itemLabel = "บทความ",
  iframeRef,
  refreshToken,
  iframeReady,
}: {
  article: ArticleWithCover;
  categories: Category[];
  onSaved?: () => void;
  compact?: boolean;
  focusPart?: string | null;
  listHref?: string;
  itemLabel?: string;
  iframeRef?: RefObject<HTMLIFrameElement | null>;
  refreshToken?: number;
  iframeReady?: number;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(article.title);
  const [slug, setSlug] = useState(article.slug);
  const [excerpt, setExcerpt] = useState(article.excerpt || "");
  const [body, setBody] = useState(article.body || "");
  const [status, setStatus] = useState<PublishStatus>(article.status);
  const [isPinned, setIsPinned] = useState(Boolean(article.isPinned));
  const [categoryId, setCategoryId] = useState(article.categoryId || "");
  const [coverMediaId, setCoverMediaId] = useState<string | null>(article.coverMediaId);
  const [coverUrl, setCoverUrl] = useState<string | null>(article.coverMedia?.url || null);
  const [metaTitle, setMetaTitle] = useState(article.metaTitle || "");
  const [metaDescription, setMetaDescription] = useState(article.metaDescription || "");
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const draftRef = useRef({
    title,
    slug,
    excerpt,
    body,
    categoryId,
    coverUrl,
    metaTitle,
    metaDescription,
  });
  draftRef.current = {
    title,
    slug,
    excerpt,
    body,
    categoryId,
    coverUrl,
    metaTitle,
    metaDescription,
  };

  /** Live draft → preview iframe (before save) */
  useEffect(() => {
    if (!compact || !iframeRef) return;
    const timer = window.setTimeout(() => {
      const win = iframeRef.current?.contentWindow;
      if (!win) return;
      const draft = draftRef.current;
      const categoryName =
        categories.find((c) => c.id === draft.categoryId)?.name || itemLabel;
      win.postMessage(
        {
          type: "CMS_PREVIEW_ARTICLE",
          article: {
            title: draft.title,
            slug: draft.slug,
            excerpt: draft.excerpt,
            body: draft.body,
            category: categoryName,
            image: draft.coverUrl || "",
            imageAlt: draft.title,
            metaTitle: draft.metaTitle || draft.title,
            metaDescription: draft.metaDescription || draft.excerpt,
          },
        },
        "*"
      );
    }, 80);
    return () => window.clearTimeout(timer);
  }, [
    title,
    slug,
    excerpt,
    body,
    categoryId,
    coverUrl,
    metaTitle,
    metaDescription,
    compact,
    iframeRef,
    refreshToken,
    iframeReady,
    categories,
    itemLabel,
  ]);

  const focused = Boolean(compact && focusPart);
  const show = (part: string) => !focusPart || focusPart === part;
  const showSeo =
    !focused ||
    focusPart === "body" ||
    focusPart === "meta" ||
    focusPart === "hero" ||
    focusPart === "cover";

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch(`/api/admin/articles/${article.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        slug,
        excerpt,
        body,
        status,
        isPinned,
        pinnedAt: isPinned ? new Date().toISOString() : null,
        categoryId: categoryId || null,
        coverMediaId,
        metaTitle,
        metaDescription,
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      toast.error(data.error || "บันทึกไม่สำเร็จ");
      return;
    }
    toast.success(`บันทึก${itemLabel}แล้ว`);
    onSaved?.();
    router.refresh();
  }

  async function onDelete() {
    if (!confirm(`ลบ${itemLabel} "${article.title}"?`)) return;
    setDeleting(true);
    const res = await fetch(`/api/admin/articles/${article.id}`, { method: "DELETE" });
    setDeleting(false);
    if (!res.ok) {
      const data = await res.json();
      toast.error(data.error || "ลบไม่สำเร็จ");
      return;
    }
    toast.success(`ลบ${itemLabel}แล้ว`);
    router.push(listHref);
    router.refresh();
  }

  const form = (
    <form onSubmit={onSubmit} className="space-y-4">
      {showSeo && (
        <SeoScorePanel
          input={{
            title,
            slug,
            excerpt,
            bodyHtml: body,
            metaTitle,
            metaDescription,
            hasCover: Boolean(coverMediaId || coverUrl),
          }}
        />
      )}

      {(show("hero") || !focused) && (
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label>หัวข้อ</Label>
              <CharHint value={title} min={30} idealMax={70} />
            </div>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          {!focused && (
            <div className="space-y-2">
              <Label>Slug</Label>
              <Input value={slug} onChange={(e) => setSlug(e.target.value)} required />
            </div>
          )}
          <div className={focused ? "space-y-4" : "grid gap-4 sm:grid-cols-2"}>
            <div className="space-y-2">
              <Label>สถานะ</Label>
              <Select
                value={status}
                onChange={(e) => setStatus(e.target.value as PublishStatus)}
              >
                {publishStatusOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-2">
              <Label>หมวดหมู่</Label>
              <Select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                <option value="">— ไม่ระบุ —</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-navy focus:ring-navy/30"
              checked={isPinned}
              onChange={(e) => setIsPinned(e.target.checked)}
            />
            <span>
              <span className="block text-sm font-medium text-slate-900">
                ปักหมุดให้อยู่ต้นรายการ
              </span>
              <span className="block text-[11px] text-slate-500">
                รายการที่ปักหมุดจะแสดงก่อนในหน้าเว็บ (บทความแนะนำ / ข่าวเด่น / แนะนำอาชีพ)
              </span>
            </span>
          </label>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label>คำโปรย</Label>
              <CharHint value={excerpt} min={50} idealMax={160} />
            </div>
            <Textarea value={excerpt} onChange={(e) => setExcerpt(e.target.value)} />
          </div>
        </div>
      )}

      {(show("cover") || !focused) && (
        <div className="space-y-2">
          <Label>ภาพปก</Label>
          <MediaPicker
            value={coverMediaId}
            previewUrl={coverUrl}
            hint="16:10 · อย่างน้อย 1200×750 px"
            onSelect={(media: Media | null) => {
              setCoverMediaId(media?.id || null);
              setCoverUrl(media?.url || null);
            }}
          />
        </div>
      )}

      {(show("meta") || !focused) && (
        <div className="space-y-4">
          {focused && (
            <div className="space-y-2">
              <Label>Slug</Label>
              <Input value={slug} onChange={(e) => setSlug(e.target.value)} required />
              <p className="text-[10px] text-slate-500">
                ใช้ตัวพิมพ์เล็ก ตัวเลข และขีดกลาง เช่น news-seminar-family
              </p>
            </div>
          )}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label>SEO Title</Label>
              <CharHint value={metaTitle || title} min={30} idealMax={60} hardMax={70} />
            </div>
            <Input
              value={metaTitle}
              onChange={(e) => setMetaTitle(e.target.value)}
              placeholder={title || "ใช้หัวข้อหลักถ้าเว้นว่าง"}
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label>SEO Description</Label>
              <CharHint
                value={metaDescription || excerpt}
                min={120}
                idealMax={160}
                hardMax={180}
              />
            </div>
            <Textarea
              value={metaDescription}
              onChange={(e) => setMetaDescription(e.target.value)}
              placeholder={excerpt || "สรุปเนื้อหา 120–160 ตัวอักษร"}
            />
          </div>
        </div>
      )}

      {(show("body") || !focused) && (
        <div className="space-y-2">
          <Label>เนื้อหา</Label>
          <p className="text-[11px] text-slate-500">
            ใช้ H2/H3 แบ่งหัวข้อ · แทรกรูปจากคลังสื่อ · เขียนเนื้อหาให้ครบเพื่อคะแนน SEO
          </p>
          <RichTextEditor
            value={body}
            onChange={setBody}
            minHeightClassName={compact ? "min-h-[240px]" : "min-h-[320px]"}
          />
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          บันทึก
        </Button>
        {!focused && (
          <Button type="button" variant="danger" disabled={deleting} onClick={onDelete}>
            {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
            ลบ{itemLabel}
          </Button>
        )}
      </div>
    </form>
  );

  if (compact) return form;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">แก้ไข{itemLabel}</CardTitle>
      </CardHeader>
      <CardContent>{form}</CardContent>
    </Card>
  );
}
