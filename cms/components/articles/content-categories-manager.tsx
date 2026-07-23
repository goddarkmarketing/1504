"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Category } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { slugify } from "@/lib/slug";

export type ContentCategoryRow = Category & {
  _count?: { articles?: number };
};

type Props = {
  initialItems: ContentCategoryRow[];
  categoryType: "ARTICLE" | "NEWS";
  listHref: string;
  countLabel?: string;
};

export function ContentCategoriesManager({
  initialItems,
  categoryType,
  listHref,
  countLabel = "รายการ",
}: Props) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [loading, setLoading] = useState(false);

  const [editItem, setEditItem] = useState<ContentCategoryRow | null>(null);
  const [editName, setEditName] = useState("");
  const [editSlug, setEditSlug] = useState("");
  const [editSlugTouched, setEditSlugTouched] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  function openEdit(item: ContentCategoryRow) {
    setEditItem(item);
    setEditName(item.name);
    setEditSlug(item.slug);
    setEditSlugTouched(true);
  }

  function closeEdit() {
    setEditItem(null);
    setSaving(false);
  }

  async function createItem(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, slug, type: categoryType }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      toast.error(data.error || "เพิ่มหมวดไม่สำเร็จ");
      return;
    }
    setItems((prev) =>
      [...prev, { ...data, _count: { articles: 0 } }].sort((a, b) =>
        a.name.localeCompare(b.name, "th")
      )
    );
    setName("");
    setSlug("");
    setSlugTouched(false);
    toast.success("เพิ่มหมวดแล้ว");
    router.refresh();
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editItem) return;
    setSaving(true);
    const res = await fetch(`/api/admin/categories/${editItem.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: editName,
        slug: editSlug,
      }),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      toast.error(data.error || "บันทึกไม่สำเร็จ");
      return;
    }
    setItems((prev) =>
      prev
        .map((i) =>
          i.id === editItem.id
            ? { ...i, name: data.name, slug: data.slug }
            : i
        )
        .sort((a, b) => a.name.localeCompare(b.name, "th"))
    );
    toast.success("บันทึกหมวดแล้ว");
    closeEdit();
    router.refresh();
  }

  async function removeItem(id: string) {
    if (!confirm("ลบหมวดนี้?")) return;
    const res = await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "ลบไม่สำเร็จ");
      return;
    }
    setItems((prev) => prev.filter((i) => i.id !== id));
    toast.success("ลบหมวดแล้ว");
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <form
        onSubmit={createItem}
        className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:flex-row sm:flex-wrap sm:items-end"
      >
        <div className="min-w-[10rem] flex-1 space-y-1.5">
          <Label className="text-xs text-slate-500">ชื่อหมวด</Label>
          <Input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!slugTouched) setSlug(slugify(e.target.value));
            }}
            placeholder="เช่น ประกันสุขภาพ"
            required
          />
        </div>
        <div className="min-w-[8rem] flex-1 space-y-1.5 sm:max-w-[12rem]">
          <Label className="text-xs text-slate-500">รหัสหมวด (slug)</Label>
          <Input
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value);
            }}
            placeholder="health"
            required
          />
        </div>
        <Button type="submit" disabled={loading} className="h-10 w-full sm:w-auto">
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          เพิ่มหมวด
        </Button>
      </form>

      <Card>
        <CardContent className="p-0">
          {items.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">
              ยังไม่มีหมวดหมู่ — กรอกฟอร์มด้านบนเพื่อเพิ่ม
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-medium">หมวดหมู่</th>
                    <th className="px-4 py-3 font-medium">รหัส</th>
                    <th className="px-4 py-3 font-medium">จำนวน</th>
                    <th className="px-4 py-3 font-medium" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((item) => {
                    const count = item._count?.articles ?? 0;
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/80">
                        <td className="px-4 py-3">
                          <p className="font-medium text-slate-900">{item.name}</p>
                        </td>
                        <td className="px-4 py-3 text-slate-500">/{item.slug}</td>
                        <td className="px-4 py-3">
                          <Link
                            href={`${listHref}?category=${encodeURIComponent(item.slug)}`}
                            className="font-medium text-navy hover:underline"
                          >
                            {count} {countLabel}
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-2">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => openEdit(item)}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              แก้ไข
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="text-red-600 hover:bg-red-50 hover:text-red-700"
                              onClick={() => removeItem(item.id)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              ลบ
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={Boolean(editItem)} onOpenChange={(open) => !open && closeEdit()}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>แก้ไขหมวดหมู่</DialogTitle>
          </DialogHeader>
          <form onSubmit={saveEdit} className="space-y-4">
            <div className="space-y-2">
              <Label>ชื่อหมวด</Label>
              <Input
                value={editName}
                onChange={(e) => {
                  const value = e.target.value;
                  setEditName(value);
                  if (!editSlugTouched) setEditSlug(slugify(value));
                }}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>รหัสหมวด (slug)</Label>
              <Input
                value={editSlug}
                onChange={(e) => {
                  setEditSlugTouched(true);
                  setEditSlug(e.target.value);
                }}
                required
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={closeEdit}>
                ยกเลิก
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                บันทึก
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
