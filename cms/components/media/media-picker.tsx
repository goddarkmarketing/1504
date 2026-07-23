"use client";

import { useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";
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
};

export function MediaPicker({
  value,
  previewUrl,
  onSelect,
  triggerLabel = "เลือกภาพปก",
  hint,
}: Props) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Media[]>([]);
  const [loading, setLoading] = useState(false);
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
            {loading ? (
              <div className="flex justify-center py-10">
                <Loader2 className="h-6 w-6 animate-spin text-navy" />
              </div>
            ) : items.length === 0 ? (
              <p className="py-6 text-sm text-slate-500">ยังไม่มีไฟล์ — ไปอัปโหลดที่เมนู Media ก่อน</p>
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
