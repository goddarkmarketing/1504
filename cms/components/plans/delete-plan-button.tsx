"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function DeletePlanButton({
  planId,
  planTitle,
}: {
  planId: string;
  planTitle: string;
}) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function onDelete() {
    if (!confirm(`ลบแผน "${planTitle}"?`)) return;
    setDeleting(true);
    const res = await fetch(`/api/admin/plans/${planId}`, { method: "DELETE" });
    setDeleting(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      toast.error(data.error || "ลบไม่สำเร็จ");
      return;
    }
    toast.success("ลบแผนแล้ว");
    router.refresh();
  }

  return (
    <Button
      type="button"
      size="sm"
      variant="danger"
      disabled={deleting}
      onClick={onDelete}
    >
      {deleting ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <Trash2 className="h-3.5 w-3.5" />
      )}
      ลบ
    </Button>
  );
}
