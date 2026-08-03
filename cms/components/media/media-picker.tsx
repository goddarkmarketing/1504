"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import type { Media } from "@prisma/client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type Props = {
  value?: string | null;
  previewUrl?: string | null;
  onSelect: (media: Media | null) => void;
  triggerLabel?: string;
  /** ข้อความแนะนำขนาดภาพ เช่น 16:10 · 1200×750 px */
  hint?: string;
  /** อนุญาตอัปโหลดไฟล์ใหม่จากเครื่อง (ค่าเริ่มต้น: เปิด) */
  allowUpload?: boolean;
};

export function MediaPicker({
  value,
  previewUrl,
  onSelect,
  triggerLabel = "เลือกภาพปก",
  hint,
  allowUpload = true,
}: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Media[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selected, setSelected] = useState<string | null>(value || null);

  useEffect(() => {
    setSelected(value || null);
  }, [value]);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/admin/media");
    const data = await res.json();
    setLoading(false);
    if (res.ok) setItems(data);
  }

  async function uploadFile(file: File) {
    setUploading(true);
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/admin/media", { method: "POST", body: form });
    const data = await res.json();
    setUploading(false);
    if (!res.ok) {
      toast.error(data.error || "อัปโหลดไม่สำเร็จ");
      return;
    }
    setItems((prev) => [data, ...prev]);
    setSelected(data.id);
    onSelect(data);
    setOpen(false);
    toast.success("อัปโหลดและใช้ภาพนี้แล้ว");
  }

  return (
    <div className="space-y-3">
      {hint ? (
        <p className="text-xs text-slate-500">
          ขนาดแนะนำ: <span className="font-medium text-slate-700">{hint}</span>
        </p>
      ) : null}
      {previewUrl && (
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={previewUrl} alt="Cover" className="h-40 w-full object-cover" />
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {allowUpload ? (
          <>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) await uploadFile(file);
              }}
            />
            <Button
              type="button"
              variant="outline"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
            >
              {uploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              อัปโหลดภาพใหม่
            </Button>
          </>
        ) : null}
        <Dialog
          open={open}
          onOpenChange={(next) => {
            setOpen(next);
            if (next) load();
          }}
        >
          <DialogTrigger asChild>
            <Button type="button" variant="outline">
              {triggerLabel}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>เลือกจากคลัง Media</DialogTitle>
            </DialogHeader>
            {allowUpload ? (
              <div className="flex justify-end">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={uploading}
                  onClick={() => fileRef.current?.click()}
                >
                  {uploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  อัปโหลดเข้าคลัง
                </Button>
              </div>
            ) : null}
            {loading ? (
              <div className="flex justify-center py-10">
                <Loader2 className="h-6 w-6 animate-spin text-navy" />
              </div>
            ) : items.length === 0 ? (
              <p className="py-6 text-sm text-slate-500">
                ยังไม่มีไฟล์ — กดอัปโหลดภาพใหม่ หรือไปที่เมนูคลังสื่อ
              </p>
            ) : (
              <div className="grid max-h-[50vh] grid-cols-4 gap-2 overflow-y-auto sm:grid-cols-6 lg:grid-cols-8">
                {items.map((item) => {
                  const active = selected === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelected(item.id)}
                      className={cn(
                        "relative overflow-hidden rounded-lg border text-left",
                        active ? "border-navy ring-2 ring-navy/30" : "border-slate-200"
                      )}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.url}
                        alt={item.alt || item.originalName}
                        className="aspect-square w-full object-cover"
                      />
                      {active && (
                        <span className="absolute right-2 top-2 rounded-full bg-navy p-1 text-white">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      )}
                      <span className="block truncate px-1.5 py-1 text-[10px] text-slate-600">
                        {item.originalName}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
                ยกเลิก
              </Button>
              <Button
                type="button"
                onClick={() => {
                  const media = items.find((i) => i.id === selected) || null;
                  onSelect(media);
                  setOpen(false);
                }}
              >
                ใช้ภาพนี้
              </Button>
            </div>
          </DialogContent>
        </Dialog>
        {value && (
          <Button type="button" variant="ghost" onClick={() => onSelect(null)}>
            ล้างภาพปก
          </Button>
        )}
      </div>
    </div>
  );
}
