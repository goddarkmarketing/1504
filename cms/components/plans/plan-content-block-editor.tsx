"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { RichTextEditor } from "@/components/articles/rich-text-editor";
import {
  newPlanContentBlockId,
  parsePlanContentBlocks,
  type PlanContentBlock,
} from "@/lib/plan-content-blocks";

type Props = {
  planId: string;
  initialBlocks: unknown;
  part: string;
  position: "before" | "after";
  blockId?: string | null;
  partLabel?: string;
  /** HTML จากพรีวิวตอนเปิดแก้ (ถ้ามี) */
  initialHtml?: string;
  onCancel: () => void;
  onSaved: (blocks: PlanContentBlock[]) => void;
};

export function PlanContentBlockEditor({
  planId,
  initialBlocks,
  part,
  position,
  blockId,
  partLabel,
  initialHtml,
  onCancel,
  onSaved,
}: Props) {
  const router = useRouter();
  const existing = parsePlanContentBlocks(initialBlocks);
  const editing = blockId
    ? existing.find((b) => b.id === blockId) || null
    : null;

  const [html, setHtml] = useState(
    () => initialHtml || editing?.html || ""
  );
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const title = editing
    ? "แก้ไขเนื้อหาที่แทรก"
    : position === "before"
      ? `เพิ่มเนื้อหาด้านบน${partLabel ? ` (${partLabel})` : ""}`
      : `เพิ่มเนื้อหาด้านล่าง${partLabel ? ` (${partLabel})` : ""}`;

  async function saveBlocks(next: PlanContentBlock[]) {
    const res = await fetch(`/api/admin/plans/${planId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contentBlocks: next }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || "บันทึกไม่สำเร็จ");
    }
    return next;
  }

  async function onSave() {
    const clean = html.trim();
    if (!clean || clean === "<p></p>") {
      toast.error("กรุณาใส่เนื้อหา");
      return;
    }
    setSaving(true);
    try {
      let next: PlanContentBlock[];
      if (editing) {
        next = existing.map((b) =>
          b.id === editing.id ? { ...b, html: clean } : b
        );
      } else {
        const siblings = existing.filter(
          (b) => b.part === part && b.position === position
        );
        const sortOrder =
          siblings.reduce((max, b) => Math.max(max, b.sortOrder), -1) + 1;
        next = [
          ...existing,
          {
            id: newPlanContentBlockId(),
            part,
            position,
            html: clean,
            sortOrder,
          },
        ];
      }
      const saved = await saveBlocks(next);
      toast.success(editing ? "อัปเดตเนื้อหาแล้ว" : "เพิ่มเนื้อหาแล้ว");
      onSaved(saved);
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "บันทึกไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  }

  async function onDelete() {
    if (!editing) return;
    if (!confirm("ลบเนื้อหาที่แทรกนี้?")) return;
    setDeleting(true);
    try {
      const next = existing.filter((b) => b.id !== editing.id);
      const saved = await saveBlocks(next);
      toast.success("ลบเนื้อหาแล้ว");
      onSaved(saved);
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "ลบไม่สำเร็จ");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        <p className="mt-1 text-xs text-slate-500">
          ใช้ตัวแก้ไขเดียวกับหน้าบทความ (ข้อความ / หัวข้อ / รูปจากคลังสื่อ)
        </p>
      </div>

      <div className="space-y-2">
        <RichTextEditor
          value={html}
          onChange={setHtml}
          minHeightClassName="min-h-[220px]"
        />
      </div>

      <div className="sticky bottom-0 z-10 -mx-1 flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white/95 p-3 shadow-sm backdrop-blur">
        <Button type="button" disabled={saving} onClick={onSave}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          บันทึกเนื้อหา
        </Button>
        <Button type="button" variant="outline" disabled={saving || deleting} onClick={onCancel}>
          ยกเลิก
        </Button>
        {editing ? (
          <Button
            type="button"
            variant="danger"
            disabled={saving || deleting}
            onClick={onDelete}
          >
            {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
            ลบ
          </Button>
        ) : null}
      </div>
    </div>
  );
}
