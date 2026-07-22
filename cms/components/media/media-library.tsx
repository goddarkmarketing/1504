"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import type { Media } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatBytes, formatDate } from "@/lib/utils";

type MediaRow = Media & {
  createdBy?: { name: string } | null;
  _count?: { articleCovers: number };
};

export function MediaLibrary({ initialItems }: { initialItems: MediaRow[] }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState(initialItems);
  const [alt, setAlt] = useState("");
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  async function uploadFile(file: File) {
    setUploading(true);
    const form = new FormData();
    form.append("file", file);
    form.append("alt", alt);
    const res = await fetch("/api/admin/media", { method: "POST", body: form });
    const data = await res.json();
    setUploading(false);
    if (!res.ok) {
      toast.error(data.error || "อัปโหลดไม่สำเร็จ");
      return;
    }
    setItems((prev) => [{ ...data, _count: { articleCovers: 0 } }, ...prev]);
    setAlt("");
    toast.success("อัปโหลดสำเร็จ");
    router.refresh();
  }

  async function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) await uploadFile(file);
    e.target.value = "";
  }

  async function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) await uploadFile(file);
  }

  async function saveAlt(item: MediaRow) {
    const res = await fetch(`/api/admin/media/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ alt: item.alt }),
    });
    if (!res.ok) {
      toast.error("บันทึก alt ไม่สำเร็จ");
      return;
    }
    toast.success("บันทึก alt แล้ว");
    router.refresh();
  }

  async function removeItem(id: string) {
    if (!confirm("ลบไฟล์นี้จากคลัง?")) return;
    const res = await fetch(`/api/admin/media/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "ลบไม่สำเร็จ");
      return;
    }
    setItems((prev) => prev.filter((i) => i.id !== id));
    toast.success("ลบไฟล์แล้ว");
    router.refresh();
  }

  function patch(id: string, data: Partial<MediaRow>) {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...data } : i)));
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">อัปโหลดรูปภาพ</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2 max-w-md">
            <Label>Alt text (ไม่บังคับ)</Label>
            <Input
              value={alt}
              onChange={(e) => setAlt(e.target.value)}
              placeholder="คำอธิบายรูป"
            />
          </div>
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
            className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
              dragOver ? "border-navy bg-navy/5" : "border-slate-200 bg-slate-50"
            }`}
          >
            <ImagePlus className="mb-3 h-8 w-8 text-navy" />
            <p className="text-sm font-medium text-slate-800">ลากไฟล์มาวาง หรือเลือกจากเครื่อง</p>
            <p className="mt-1 text-xs text-slate-500">JPG, PNG, WEBP, GIF — สูงสุด 5MB</p>
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={onFileChange}
            />
            <Button
              type="button"
              className="mt-4"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
            >
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              เลือกไฟล์
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.length === 0 && (
          <p className="text-sm text-slate-500 sm:col-span-2 xl:col-span-3">ยังไม่มีไฟล์ในคลัง</p>
        )}
        {items.map((item) => (
          <Card key={item.id} className="overflow-hidden">
            <div className="aspect-video bg-slate-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.url} alt={item.alt || item.originalName} className="h-full w-full object-cover" />
            </div>
            <CardContent className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{item.originalName}</p>
                  <p className="text-xs text-slate-500">
                    {formatBytes(item.size)} · {formatDate(item.createdAt)}
                  </p>
                </div>
                {(item._count?.articleCovers || 0) > 0 && (
                  <Badge variant="muted">ใช้ในบทความ</Badge>
                )}
              </div>
              <Input
                value={item.alt || ""}
                onChange={(e) => patch(item.id, { alt: e.target.value })}
                placeholder="Alt text"
              />
              <div className="flex gap-2">
                <Button type="button" size="sm" variant="outline" onClick={() => saveAlt(item)}>
                  บันทึก alt
                </Button>
                <Button type="button" size="sm" variant="danger" onClick={() => removeItem(item.id)}>
                  <Trash2 className="h-3.5 w-3.5" />
                  ลบ
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
