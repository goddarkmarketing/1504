"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Plan, PlanGroup } from "@prisma/client";
import { toast } from "sonner";
import { PlanForm, type PlanCategoryOption } from "@/components/plans/plan-form";
import { EntityPreviewEditor } from "@/components/pages/entity-preview-editor";
import {
  insertPlanContentBlockRelative,
  newPlanContentBlockId,
  parsePlanContentBlocks,
  type PlanContentBlock,
} from "@/lib/plan-content-blocks";

const PLAN_PARTS = [
  { id: "sectionNav", label: "เมนูนำทาง" },
  { id: "overview", label: "ภาพรวม" },
  { id: "images", label: "รูปภาพ" },
  { id: "stats", label: "ตัวเลขเด่น" },
  { id: "highlights", label: "จุดเด่น" },
  { id: "planInfo", label: "ข้อมูลแผน" },
  { id: "suitable", label: "เหมาะกับใคร" },
  { id: "faq", label: "FAQ" },
  { id: "cta", label: "สนใจแผนนี้" },
  { id: "seo", label: "SEO" },
  { id: "advanced", label: "ขั้นสูง" },
];

type PendingInsert = {
  part: string;
  position: "before" | "after";
  blockId?: string | null;
  relativeBlockId?: string | null;
  insertRelative?: "before" | "after" | null;
};

type Props = {
  plan: Plan;
  previewUrl: string;
  openSiteUrl: string;
  categories: PlanCategoryOption[];
};

export function PlanPreviewClient({
  plan,
  previewUrl,
  openSiteUrl,
  categories,
}: Props) {
  const router = useRouter();
  const [blocks, setBlocks] = useState<PlanContentBlock[]>(() =>
    parsePlanContentBlocks(plan.contentBlocks)
  );
  const blocksRef = useRef(blocks);
  const pendingInsertRef = useRef<PendingInsert | null>(null);
  const iframeRefHolder = useRef<HTMLIFrameElement | null>(null);
  const refreshPreviewRef = useRef<() => void>(() => {});

  useEffect(() => {
    setBlocks(parsePlanContentBlocks(plan.contentBlocks));
  }, [plan.contentBlocks]);

  useEffect(() => {
    blocksRef.current = blocks;
  }, [blocks]);

  const postToIframe = useCallback((payload: Record<string, unknown>) => {
    iframeRefHolder.current?.contentWindow?.postMessage(payload, "*");
  }, []);

  const saveBlocks = useCallback(
    async (next: PlanContentBlock[]) => {
      const res = await fetch(`/api/admin/plans/${plan.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contentBlocks: next }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "บันทึกไม่สำเร็จ");
      }
      blocksRef.current = next;
      setBlocks(next);
      return next;
    },
    [plan.id]
  );

  useEffect(() => {
    async function onMessage(event: MessageEvent) {
      const data = event.data;
      if (!data || typeof data !== "object") return;

      if (data.type === "CMS_OPEN_PLAN_RTE" && data.part) {
        pendingInsertRef.current = {
          part: String(data.part),
          position: data.position === "before" ? "before" : "after",
          blockId: data.blockId ? String(data.blockId) : null,
          relativeBlockId: data.relativeBlockId
            ? String(data.relativeBlockId)
            : null,
          insertRelative:
            data.insertRelative === "before" || data.insertRelative === "after"
              ? data.insertRelative
              : null,
        };
        return;
      }

      if (data.type === "CMS_INLINE_EDITOR_CANCEL") {
        pendingInsertRef.current = null;
        return;
      }

      if (data.type === "CMS_INLINE_EDITOR_SAVE") {
        try {
          const pending = pendingInsertRef.current;
          const existing = blocksRef.current;
          const html = String(data.html || "").trim();
          const part = String(data.part || pending?.part || "").trim();
          const resolvedPosition: "before" | "after" =
            data.position === "before" || data.position === "after"
              ? data.position
              : pending?.position || "after";
          const blockId = data.blockId
            ? String(data.blockId)
            : pending?.blockId
              ? String(pending.blockId)
              : null;
          const relativeBlockId = String(
            data.relativeBlockId || pending?.relativeBlockId || ""
          );
          const insertRelative =
            data.insertRelative === "before" || data.insertRelative === "after"
              ? data.insertRelative
              : pending?.insertRelative === "before" ||
                  pending?.insertRelative === "after"
                ? pending.insertRelative
                : null;
          if (!html || !part) throw new Error("ข้อมูลไม่ครบ");

          let next: PlanContentBlock[];
          if (blockId) {
            const found = existing.some((b) => b.id === blockId);
            next = found
              ? existing.map((b) =>
                  b.id === blockId ? { ...b, html } : b
                )
              : [
                  ...existing,
                  {
                    id: blockId,
                    part,
                    position: resolvedPosition,
                    html,
                    sortOrder: existing.length,
                  },
                ];
          } else if (relativeBlockId && insertRelative) {
            next = insertPlanContentBlockRelative(
              existing,
              relativeBlockId,
              insertRelative,
              html
            );
          } else {
            const siblings = existing.filter(
              (b) => b.part === part && b.position === resolvedPosition
            );
            const sortOrder =
              siblings.reduce((max, b) => Math.max(max, b.sortOrder), -1) + 1;
            next = [
              ...existing,
              {
                id: newPlanContentBlockId(),
                part,
                position: resolvedPosition,
                html,
                sortOrder,
              },
            ];
          }

          await saveBlocks(next);
          pendingInsertRef.current = null;
          toast.success(blockId ? "อัปเดตเนื้อหาแล้ว" : "เพิ่มเนื้อหาแล้ว");
          postToIframe({ type: "CMS_INLINE_EDITOR_SAVE_RESULT", ok: true });
          postToIframe({ type: "CMS_CLOSE_PLAN_RTE" });
          postToIframe({
            type: "CMS_APPLY_CONTENT_BLOCKS",
            contentBlocks: next,
          });
          refreshPreviewRef.current();
          router.refresh();
        } catch (e) {
          const message = e instanceof Error ? e.message : "บันทึกไม่สำเร็จ";
          toast.error(message);
          postToIframe({
            type: "CMS_INLINE_EDITOR_SAVE_RESULT",
            ok: false,
            error: message,
          });
        }
        return;
      }

      if (data.type === "CMS_INLINE_EDITOR_DELETE") {
        try {
          const pending = pendingInsertRef.current;
          const blockId = String(data.blockId || pending?.blockId || "");
          if (!blockId) throw new Error("ไม่พบเนื้อหาที่จะลบ");
          const next = blocksRef.current.filter((b) => b.id !== blockId);
          await saveBlocks(next);
          pendingInsertRef.current = null;
          toast.success("ลบเนื้อหาแล้ว");
          postToIframe({ type: "CMS_INLINE_EDITOR_SAVE_RESULT", ok: true });
          postToIframe({ type: "CMS_CLOSE_PLAN_RTE" });
          postToIframe({
            type: "CMS_APPLY_CONTENT_BLOCKS",
            contentBlocks: next,
          });
          refreshPreviewRef.current();
          router.refresh();
        } catch (e) {
          const message = e instanceof Error ? e.message : "ลบไม่สำเร็จ";
          toast.error(message);
          postToIframe({
            type: "CMS_INLINE_EDITOR_SAVE_RESULT",
            ok: false,
            error: message,
          });
        }
      }
    }

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [postToIframe, saveBlocks, router]);

  return (
    <EntityPreviewEditor
      title={plan.title}
      subtitle={`${plan.pageUrl} · /${plan.slug}`}
      status={plan.status}
      backHref="/plans"
      backLabel="กลับรายการ"
      previewUrl={previewUrl}
      openSiteUrl={openSiteUrl}
      drawerClassName="w-[28rem]"
      previewPadClassName="pr-[28rem]"
      parts={PLAN_PARTS}
    >
      {({
        refreshPreview,
        refreshToken,
        iframeReady,
        activePart,
        iframeRef,
      }) => (
        <PlanPreviewBridge
          iframeRef={iframeRef}
          iframeRefHolder={iframeRefHolder}
          refreshPreview={refreshPreview}
          refreshPreviewRef={refreshPreviewRef}
          iframeReady={iframeReady}
        >
          <PlanForm
            mode="edit"
            plan={plan}
            compact
            focusPart={activePart}
            iframeRef={iframeRef}
            refreshToken={refreshToken}
            iframeReady={iframeReady}
            categoryOptions={categories}
            liveContentBlocks={blocks}
            onSaved={refreshPreview}
          />
        </PlanPreviewBridge>
      )}
    </EntityPreviewEditor>
  );
}

function PlanPreviewBridge({
  iframeRef,
  iframeRefHolder,
  refreshPreview,
  refreshPreviewRef,
  iframeReady,
  children,
}: {
  iframeRef: React.RefObject<HTMLIFrameElement | null>;
  iframeRefHolder: React.MutableRefObject<HTMLIFrameElement | null>;
  refreshPreview: () => void;
  refreshPreviewRef: React.MutableRefObject<() => void>;
  iframeReady: number;
  children: React.ReactNode;
}) {
  useEffect(() => {
    iframeRefHolder.current = iframeRef.current;
    refreshPreviewRef.current = refreshPreview;
  }, [
    iframeRef,
    iframeRefHolder,
    refreshPreview,
    refreshPreviewRef,
    iframeReady,
  ]);

  return <>{children}</>;
}

export type { PlanCategoryOption, PlanGroup };
