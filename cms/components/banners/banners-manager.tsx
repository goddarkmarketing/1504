"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Banner, Media } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MediaPicker } from "@/components/media/media-picker";

type BannerRow = Banner & { mediaUrl?: string | null };

export function BannersManager({ initialItems }: { initialItems: BannerRow[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [title, setTitle] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [pageSlug, setPageSlug] = useState("");
  const [mediaId, setMediaId] = useState<string | null>(null);
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function createItem(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/admin/banners", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, linkUrl, pageSlug, mediaId }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      toast.error(data.error || "เพิ่มไม่สำเร็จ");
      return;
    }
    setItems((prev) => [...prev, { ...data, mediaUrl }]);
    setTitle("");
    setLinkUrl("");
    setPageSlug("");
    setMediaId(null);
    setMediaUrl(null);
    toast.success("เพิ่มแบนเนอร์แล้ว");
    router.refresh();
  }

  async function saveItem(item: BannerRow) {
    const res = await fetch(`/api/admin/banners/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: item.title,
        linkUrl: item.linkUrl,
        pageSlug: item.pageSlug,
        mediaId: item.mediaId,
        sortOrder: item.sortOrder,
        isActive: item.isActive,
      }),
    });
    if (!res.ok) {
      toast.error("บันทึกไม่สำเร็จ");
      return;
    }
    toast.success("บันทึกแล้ว");
    router.refresh();
  }

  async function removeItem(id: string) {
    if (!confirm("ลบแบนเนอร์นี้?")) return;
    const res = await fetch(`/api/admin/banners/${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("ลบไม่สำเร็จ");
      return;
    }
    setItems((prev) => prev.filter((i) => i.id !== id));
    toast.success("ลบแล้ว");
    router.refresh();
  }

  function patch(id: string, data: Partial<BannerRow>) {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...data } : i)));
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">เพิ่มแบนเนอร์</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={createItem} className="space-y-3">
            <div className="space-y-2">
              <Label>ชื่อ</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>รูปแบนเนอร์</Label>
              <MediaPicker
                value={mediaId}
                previewUrl={mediaUrl}
                triggerLabel="เลือกภาพ"
                onSelect={(media: Media | null) => {
                  setMediaId(media?.id || null);
                  setMediaUrl(media?.url || null);
                }}
              />
            </div>
            <div className="space-y-2">
              <Label>ลิงก์</Label>
              <Input value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Page slug</Label>
              <Input value={pageSlug} onChange={(e) => setPageSlug(e.target.value)} placeholder="home" />
            </div>
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              เพิ่ม
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">รายการ ({items.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {items.map((item) => (
            <div key={item.id} className="rounded-lg border border-slate-200 p-4 space-y-3">
              <div className="flex items-center gap-2">
                {item.isActive ? (
                  <Badge variant="success">เปิดใช้</Badge>
                ) : (
                  <Badge variant="muted">ปิด</Badge>
                )}
              </div>
              <MediaPicker
                value={item.mediaId}
                previewUrl={item.mediaUrl || null}
                triggerLabel="เปลี่ยนภาพ"
                onSelect={(media: Media | null) =>
                  patch(item.id, { mediaId: media?.id || null, mediaUrl: media?.url || null })
                }
              />
              <Input value={item.title} onChange={(e) => patch(item.id, { title: e.target.value })} />
              <Input
                value={item.linkUrl || ""}
                onChange={(e) => patch(item.id, { linkUrl: e.target.value })}
                placeholder="ลิงก์"
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  value={item.pageSlug || ""}
                  onChange={(e) => patch(item.id, { pageSlug: e.target.value })}
                  placeholder="page slug"
                />
                <Input
                  type="number"
                  value={item.sortOrder}
                  onChange={(e) => patch(item.id, { sortOrder: Number(e.target.value) })}
                />
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-600">
                <input
                  type="checkbox"
                  checked={item.isActive}
                  onChange={(e) => patch(item.id, { isActive: e.target.checked })}
                />
                เปิดใช้งาน
              </label>
              <div className="flex gap-2">
                <Button type="button" size="sm" onClick={() => saveItem(item)}>
                  บันทึก
                </Button>
                <Button type="button" size="sm" variant="danger" onClick={() => removeItem(item.id)}>
                  <Trash2 className="h-3.5 w-3.5" />
                  ลบ
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
