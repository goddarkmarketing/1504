"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ExternalLink,
  FileText,
  Loader2,
  ShieldCheck,
  X,
} from "lucide-react";
import { toast } from "sonner";
import type { PlanGroup, PublishStatus } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { MediaPicker } from "@/components/media/media-picker";
import { publishStatusOptions } from "@/lib/constants";
import { planGroupOptions } from "@/lib/plan-constants";
import type { CollectionEntityType } from "@/lib/site-pages";
import { cn } from "@/lib/utils";

type PlanRow = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  group: PlanGroup;
  categoryKey: string;
  tagLabel: string | null;
  pageUrl: string;
  imageUrl: string | null;
  status: PublishStatus;
  isVisible: boolean;
  sortOrder: number;
};

type ArticleRow = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  body: string | null;
  status: PublishStatus;
  categoryId: string | null;
  coverMediaId: string | null;
  coverMedia?: { id: string; url: string; alt: string | null } | null;
  category?: { id: string; name: string } | null;
};

type CategoryRow = { id: string; name: string; slug: string };

type Props = {
  open: boolean;
  entityType: CollectionEntityType | null;
  label?: string;
  contentKind?: "ARTICLE" | "NEWS";
  onClose: () => void;
  onSaved: () => void;
};

export function CollectionEditDrawer({
  open,
  entityType,
  label,
  contentKind = "ARTICLE",
  onClose,
  onSaved,
}: Props) {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [plans, setPlans] = useState<PlanRow[]>([]);
  const [articles, setArticles] = useState<ArticleRow[]>([]);
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [editPlan, setEditPlan] = useState<PlanRow | null>(null);
  const [editArticle, setEditArticle] = useState<ArticleRow | null>(null);

  useEffect(() => {
    if (!open || !entityType) {
      setEditPlan(null);
      setEditArticle(null);
      return;
    }
    setLoading(true);
    setEditPlan(null);
    setEditArticle(null);

    const load =
      entityType === "plan"
        ? fetch("/api/admin/plans")
            .then(async (res) => {
              const data = await res.json();
              if (!res.ok) throw new Error(data.error || "โหลดแผนไม่สำเร็จ");
              setPlans(data);
            })
        : Promise.all([
            fetch(`/api/admin/articles?kind=${contentKind}`).then(async (res) => {
              const data = await res.json();
              if (!res.ok) throw new Error(data.error || "โหลดรายการไม่สำเร็จ");
              setArticles(data);
            }),
            fetch(`/api/admin/categories?type=${contentKind === "NEWS" ? "NEWS" : "ARTICLE"}`)
              .then(async (res) => {
                if (!res.ok) return [];
                return res.json();
              })
              .then((data) => setCategories(Array.isArray(data) ? data : []))
              .catch(() => setCategories([])),
          ]);

    load
      .catch((e) => toast.error(e.message || "โหลดไม่สำเร็จ"))
      .finally(() => setLoading(false));
  }, [open, entityType, contentKind]);

  if (!open || !entityType) return null;

  const itemLabel = contentKind === "NEWS" ? "ข่าวสาร" : "บทความ";
  const title =
    label ||
    (entityType === "plan" ? "แผนประกัน" : itemLabel);

  async function savePlan() {
    if (!editPlan) return;
    setSaving(true);
    const res = await fetch(`/api/admin/plans/${editPlan.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: editPlan.title,
        slug: editPlan.slug,
        excerpt: editPlan.excerpt,
        group: editPlan.group,
        categoryKey: editPlan.categoryKey,
        tagLabel: editPlan.tagLabel,
        pageUrl: editPlan.pageUrl,
        imageUrl: editPlan.imageUrl,
        status: editPlan.status,
        isVisible: editPlan.isVisible,
        sortOrder: editPlan.sortOrder,
      }),
    });
    setSaving(false);
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "บันทึกไม่สำเร็จ");
      return;
    }
    toast.success("บันทึกแผนประกันแล้ว");
    setPlans((prev) => prev.map((p) => (p.id === data.id ? { ...p, ...data } : p)));
    setEditPlan(null);
    onSaved();
  }

  async function saveArticle() {
    if (!editArticle) return;
    setSaving(true);
    const res = await fetch(`/api/admin/articles/${editArticle.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: editArticle.title,
        slug: editArticle.slug,
        excerpt: editArticle.excerpt,
        body: editArticle.body,
        status: editArticle.status,
        categoryId: editArticle.categoryId,
        coverMediaId: editArticle.coverMediaId,
      }),
    });
    setSaving(false);
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "บันทึกไม่สำเร็จ");
      return;
    }
    toast.success(`บันทึก${itemLabel}แล้ว`);
    setArticles((prev) =>
      prev.map((a) => (a.id === data.id ? { ...a, ...data } : a))
    );
    setEditArticle(null);
    onSaved();
  }

  return (
    <div className="fixed bottom-0 right-0 top-16 z-[100] flex">
      <aside className="relative flex h-full w-[22rem] max-w-[calc(100vw-4rem)] flex-col border-l border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <div className="min-w-0">
            {(editPlan || editArticle) && (
              <button
                type="button"
                className="mb-1 flex items-center gap-1 text-xs text-slate-500 hover:text-navy"
                onClick={() => {
                  setEditPlan(null);
                  setEditArticle(null);
                }}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                กลับรายการ
              </button>
            )}
            <h3 className="truncate text-base font-semibold text-slate-900">{title}</h3>
            <p className="text-xs text-slate-500">
              {editPlan || editArticle
                ? "แก้ไขแล้วกดบันทึก — พรีวิวจะรีเฟรช"
                : "เลือกรายการเพื่อแก้ไขในพรีวิว"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-navy" />
            </div>
          ) : editPlan ? (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label className="text-xs">ชื่อแผน</Label>
                <Input
                  value={editPlan.title}
                  onChange={(e) => setEditPlan({ ...editPlan, title: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">คำอธิบายสั้น</Label>
                <Textarea
                  value={editPlan.excerpt || ""}
                  onChange={(e) => setEditPlan({ ...editPlan, excerpt: e.target.value })}
                  className="min-h-[80px]"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">กลุ่ม</Label>
                <Select
                  value={editPlan.group}
                  onChange={(e) =>
                    setEditPlan({ ...editPlan, group: e.target.value as PlanGroup })
                  }
                >
                  {planGroupOptions.map((g) => (
                    <option key={g.value} value={g.value}>
                      {g.label}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">ป้าย (badge)</Label>
                <Input
                  value={editPlan.tagLabel || ""}
                  onChange={(e) => setEditPlan({ ...editPlan, tagLabel: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">ลิงก์หน้ารายละเอียด</Label>
                <Input
                  value={editPlan.pageUrl}
                  onChange={(e) => setEditPlan({ ...editPlan, pageUrl: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">สถานะ</Label>
                <Select
                  value={editPlan.status}
                  onChange={(e) =>
                    setEditPlan({
                      ...editPlan,
                      status: e.target.value as PublishStatus,
                    })
                  }
                >
                  {publishStatusOptions.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">รูปภาพ</Label>
                <Input
                  value={editPlan.imageUrl || ""}
                  onChange={(e) => setEditPlan({ ...editPlan, imageUrl: e.target.value })}
                />
                <MediaPicker
                  previewUrl={editPlan.imageUrl}
                  triggerLabel="เลือกจากคลัง"
                  onSelect={(media) =>
                    setEditPlan({
                      ...editPlan,
                      imageUrl: media?.url || "",
                    })
                  }
                />
              </div>
              <Button asChild variant="outline" size="sm" className="w-full">
                <Link href={`/plans/${editPlan.id}`} target="_blank">
                  <ExternalLink className="h-4 w-4" />
                  แก้ไขแบบเต็ม
                </Link>
              </Button>
            </div>
          ) : editArticle ? (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label className="text-xs">หัวข้อ</Label>
                <Input
                  value={editArticle.title}
                  onChange={(e) =>
                    setEditArticle({ ...editArticle, title: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">คำอธิบายสั้น</Label>
                <Textarea
                  value={editArticle.excerpt || ""}
                  onChange={(e) =>
                    setEditArticle({ ...editArticle, excerpt: e.target.value })
                  }
                  className="min-h-[80px]"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">หมวดหมู่</Label>
                <Select
                  value={editArticle.categoryId || ""}
                  onChange={(e) =>
                    setEditArticle({
                      ...editArticle,
                      categoryId: e.target.value || null,
                    })
                  }
                >
                  <option value="">— ไม่ระบุ —</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">สถานะ</Label>
                <Select
                  value={editArticle.status}
                  onChange={(e) =>
                    setEditArticle({
                      ...editArticle,
                      status: e.target.value as PublishStatus,
                    })
                  }
                >
                  {publishStatusOptions.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">รูปปก</Label>
                <MediaPicker
                  previewUrl={editArticle.coverMedia?.url || null}
                  triggerLabel="เลือกจากคลัง"
                  onSelect={(media) =>
                    setEditArticle({
                      ...editArticle,
                      coverMediaId: media?.id || null,
                      coverMedia: media
                        ? { id: media.id, url: media.url, alt: media.alt }
                        : null,
                    })
                  }
                />
              </div>
              <Button asChild variant="outline" size="sm" className="w-full">
                <Link
                  href={`${contentKind === "NEWS" ? "/news" : "/articles"}/${editArticle.id}`}
                  target="_blank"
                >
                  <ExternalLink className="h-4 w-4" />
                  แก้ไขแบบเต็ม
                </Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-1.5">
              {entityType === "plan" &&
                plans.map((plan) => (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setEditPlan(plan)}
                    className={cn(
                      "flex w-full items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-left hover:border-navy/30 hover:bg-white"
                    )}
                  >
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-navy" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-slate-900">
                        {plan.title}
                      </span>
                      <span className="block text-[11px] text-slate-500">
                        {plan.group === "LIFE" ? "ชีวิต" : "วินาศภัย"} · {plan.status}
                      </span>
                    </span>
                  </button>
                ))}
              {entityType === "article" &&
                articles.map((article) => (
                  <button
                    key={article.id}
                    type="button"
                    onClick={() => setEditArticle(article)}
                    className="flex w-full items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-left hover:border-navy/30 hover:bg-white"
                  >
                    <FileText className="mt-0.5 h-4 w-4 shrink-0 text-navy" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-slate-900">
                        {article.title}
                      </span>
                      <span className="block text-[11px] text-slate-500">
                        {article.category?.name || "ไม่มีหมวด"} · {article.status}
                      </span>
                    </span>
                  </button>
                ))}
              {entityType === "plan" && plans.length === 0 && (
                <p className="py-8 text-center text-xs text-slate-500">ยังไม่มีแผนประกัน</p>
              )}
              {entityType === "article" && articles.length === 0 && (
                <p className="py-8 text-center text-xs text-slate-500">ยังไม่มี{itemLabel}</p>
              )}
            </div>
          )}
        </div>

        <div className="flex gap-2 border-t border-slate-200 p-3">
          <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
            ปิด
          </Button>
          {(editPlan || editArticle) && (
            <Button
              type="button"
              className="flex-1"
              disabled={saving}
              onClick={editPlan ? savePlan : saveArticle}
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              บันทึก
            </Button>
          )}
        </div>
      </aside>
    </div>
  );
}
