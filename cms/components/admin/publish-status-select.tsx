"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { PublishStatus } from "@prisma/client";
import { Select } from "@/components/ui/select";
import { publishStatusOptions } from "@/lib/constants";
import { cn } from "@/lib/utils";

type Resource = "articles" | "plans";

export function PublishStatusSelect({
  resource,
  id,
  status,
  className,
}: {
  resource: Resource;
  id: string;
  status: PublishStatus;
  className?: string;
}) {
  const router = useRouter();
  const [value, setValue] = useState<PublishStatus>(status);
  const [loading, setLoading] = useState(false);

  async function onChange(next: PublishStatus) {
    if (next === value) return;
    const prev = value;
    setValue(next);
    setLoading(true);
    const res = await fetch(`/api/admin/${resource}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    setLoading(false);
    if (!res.ok) {
      setValue(prev);
      const data = await res.json().catch(() => ({}));
      toast.error(data.error || "อัปเดตสถานะไม่สำเร็จ");
      return;
    }
    toast.success(
      next === "PUBLISHED"
        ? "เผยแพร่แล้ว — แสดงบนหน้าบ้าน"
        : next === "DRAFT"
          ? "เป็นฉบับร่างแล้ว — ไม่แสดงบนหน้าบ้าน"
          : "อัปเดตสถานะแล้ว"
    );
    router.refresh();
  }

  return (
    <div className={cn("relative inline-flex min-w-[7.5rem] items-center", className)}>
      <Select
        value={value}
        disabled={loading}
        onChange={(e) => onChange(e.target.value as PublishStatus)}
        className={cn(
          "h-8 py-1 pr-7 text-xs font-medium",
          value === "PUBLISHED" && "border-emerald-200 bg-emerald-50 text-emerald-800",
          value === "DRAFT" && "border-slate-200 bg-slate-50 text-slate-700",
          value === "HIDDEN" && "border-amber-200 bg-amber-50 text-amber-800"
        )}
        aria-label="สถานะการเผยแพร่"
      >
        {publishStatusOptions.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </Select>
      {loading ? (
        <Loader2 className="pointer-events-none absolute right-2 h-3.5 w-3.5 animate-spin text-slate-400" />
      ) : null}
    </div>
  );
}
