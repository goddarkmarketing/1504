"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Category } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { slugify } from "@/lib/slug";

type CategoryRow = Category & { _count?: { articles: number } };

export function CategoriesManager({ initialItems }: { initialItems: CategoryRow[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [loading, setLoading] = useState(false);

  async function createItem(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, slug }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      toast.error(data.error || "เพิ่มหมวดไม่สำเร็จ");
      return;
    }
    setItems((prev) => [...prev, { ...data, _count: { articles: 0 } }].sort((a, b) => a.name.localeCompare(b.name)));
    setName("");
    setSlug("");
    setSlugTouched(false);
    toast.success("เพิ่มหมวดแล้ว");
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
    <Card>
      <CardHeader>
        <CardTitle className="text-base">หมวดหมู่บทความ</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={createItem} className="space-y-3">
          <div className="space-y-2">
            <Label>ชื่อหมวด</Label>
            <Input
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!slugTouched) setSlug(slugify(e.target.value));
              }}
              required
            />
          </div>
          <div className="space-y-2">
            <Label>Slug</Label>
            <Input
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value);
              }}
              required
            />
          </div>
          <Button type="submit" size="sm" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            เพิ่มหมวด
          </Button>
        </form>

        <ul className="space-y-2">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 px-3 py-2"
            >
              <div>
                <p className="text-sm font-medium">{item.name}</p>
                <p className="text-xs text-slate-500">/{item.slug}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="muted">{item._count?.articles || 0}</Badge>
                <Button type="button" size="icon" variant="ghost" onClick={() => removeItem(item.id)}>
                  <Trash2 className="h-4 w-4 text-red-600" />
                </Button>
              </div>
            </li>
          ))}
          {items.length === 0 && <p className="text-sm text-slate-500">ยังไม่มีหมวดหมู่</p>}
        </ul>
      </CardContent>
    </Card>
  );
}
