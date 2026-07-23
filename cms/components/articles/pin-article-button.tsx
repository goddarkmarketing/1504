"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Pin, PinOff } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function PinArticleButton({
  articleId,
  isPinned,
  label = "รายการ",
}: {
  articleId: string;
  isPinned: boolean;
  label?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function toggle() {
    setLoading(true);
    const next = !isPinned;
    const res = await fetch(`/api/admin/articles/${articleId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        isPinned: next,
        pinnedAt: next ? new Date().toISOString() : null,
      }),
    });
    setLoading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      toast.error(data.error || "อัปเดตปักหมุดไม่สำเร็จ");
      return;
    }
    toast.success(next ? `ปักหมุด${label}แล้ว` : `เลิกปักหมุด${label}แล้ว`);
    router.refresh();
  }

  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      className={
        isPinned
          ? "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
          : undefined
      }
      disabled={loading}
      onClick={toggle}
      title={isPinned ? "เลิกปักหมุด" : "ปักหมุดให้อยู่ต้นรายการ"}
    >
      {loading ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : isPinned ? (
        <PinOff className="h-3.5 w-3.5" />
      ) : (
        <Pin className="h-3.5 w-3.5" />
      )}
      {isPinned ? "เลิกปัก" : "ปักหมุด"}
    </Button>
  );
}
