"use client";

import { useState } from "react";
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
import { publishStatusOptions } from "@/lib/constants";

type ArticleWithCover = Article & {
  coverMedia?: Pick<Media, "id" | "url" | "alt"> | null;
};

export function EditArticleForm({
  article,
  categories,
}: {
  article: ArticleWithCover;
  categories: Category[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState(article.title);
  const [slug, setSlug] = useState(article.slug);
  const [excerpt, setExcerpt] = useState(article.excerpt || "");
  const [body, setBody] = useState(article.body || "");
  const [status, setStatus] = useState<PublishStatus>(article.status);
  const [categoryId, setCategoryId] = useState(article.categoryId || "");
  const [coverMediaId, setCoverMediaId] = useState<string | null>(article.coverMediaId);
  const [coverUrl, setCoverUrl] = useState<string | null>(article.coverMedia?.url || null);
  const [metaTitle, setMetaTitle] = useState(article.metaTitle || "");
  const [metaDescription, setMetaDescription] = useState(article.metaDescription || "");
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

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
    toast.success("บันทึกบทความแล้ว");
    router.refresh();
  }

  async function onDelete() {
    if (!confirm(`ลบบทความ "${article.title}"?`)) return;
    setDeleting(true);
    const res = await fetch(`/api/admin/articles/${article.id}`, { method: "DELETE" });
    setDeleting(false);
    if (!res.ok) {
      const data = await res.json();
      toast.error(data.error || "ลบไม่สำเร็จ");
      return;
    }
    toast.success("ลบบทความแล้ว");
    router.push("/articles");
    router.refresh();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">แก้ไขบทความ</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>หัวข้อ</Label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label>Slug</Label>
                <Input value={slug} onChange={(e) => setSlug(e.target.value)} required />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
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
              <div className="space-y-2">
                <Label>คำโปรย</Label>
                <Textarea value={excerpt} onChange={(e) => setExcerpt(e.target.value)} />
              </div>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>ภาพปก</Label>
                <MediaPicker
                  value={coverMediaId}
                  previewUrl={coverUrl}
                  onSelect={(media: Media | null) => {
                    setCoverMediaId(media?.id || null);
                    setCoverUrl(media?.url || null);
                  }}
                />
              </div>
              <div className="space-y-2">
                <Label>SEO Title</Label>
                <Input value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>SEO Description</Label>
                <Textarea
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                />
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <Label>เนื้อหา</Label>
            <Textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="min-h-[280px]"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              บันทึก
            </Button>
            <Button type="button" variant="danger" disabled={deleting} onClick={onDelete}>
              {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
              ลบบทความ
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
