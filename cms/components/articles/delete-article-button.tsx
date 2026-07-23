"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function DeleteArticleButton({
  articleId,
  articleTitle,
  label = "รายการ",
}: {
  articleId: string;
  articleTitle: string;
  label?: string;
}) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function onDelete() {
    if (!confirm(`ลบ${label} "${articleTitle}"?`)) return;
    setDeleting(true);
    const res = await fetch(`/api/admin/articles/${articleId}`, {
      method: "DELETE",
    });
    setDeleting(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      toast.error(data.error || "ลบไม่สำเร็จ");
      return;
    }
    toast.success(`ลบ${label}แล้ว`);
    router.refresh();
  }

  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      className="text-red-600 hover:bg-red-50 hover:text-red-700"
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
