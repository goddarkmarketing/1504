"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MessageSquareWarning, Pencil, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CATEGORY_LABELS, PRIORITY_LABELS } from "@/lib/feedback-shared";
import { cn } from "@/lib/utils";

type Meta = {
  page: string;
  url: string;
  route: string;
  section: string;
  feedbackId: string;
  selector: string;
  elementTag: string;
  elementText: string;
  componentName: string;
  boundingRect: {
    x: number;
    y: number;
    width: number;
    height: number;
    top: number;
    left: number;
  };
  viewport: { width: number; height: number };
  scrollPosition: { x: number; y: number };
};

function isToolUi(el: Element | null) {
  if (!el || !(el instanceof Element)) return true;
  return Boolean(
    el.closest("[data-fb-tool]") ||
      el.closest("[data-fb-highlight]") ||
      el.closest("[role='dialog']")
  );
}

function cssEscape(value: string) {
  if (typeof CSS !== "undefined" && CSS.escape) return CSS.escape(value);
  return value.replace(/[^a-zA-Z0-9_-]/g, "\\$&");
}

function buildSelector(el: Element) {
  if (el.id) return `#${cssEscape(el.id)}`;
  const fb = el.getAttribute("data-feedback-id");
  if (fb) return `[data-feedback-id="${fb.replace(/"/g, '\\"')}"]`;

  const parts: string[] = [];
  let cur: Element | null = el;
  while (cur && cur.nodeType === 1 && parts.length < 5) {
    let part = cur.tagName.toLowerCase();
    if (cur.classList?.length) {
      const cls = Array.from(cur.classList).slice(0, 2).join(".");
      if (cls) part += `.${cls}`;
    }
    const parent: Element | null = cur.parentElement;
    if (parent) {
      const siblings = Array.from(parent.children).filter(
        (c) => c.tagName === cur!.tagName
      );
      if (siblings.length > 1) {
        const index = siblings.indexOf(cur) + 1;
        part += `:nth-of-type(${index})`;
      }
    }
    parts.unshift(part);
    if (cur.getAttribute("data-feedback-id") || cur.id) break;
    cur = parent;
    if (cur === document.body || cur === document.documentElement) break;
  }
  return parts.join(" > ");
}

function nearestFeedbackId(el: Element) {
  let cur: Element | null = el;
  while (cur && cur !== document.body) {
    const id = cur.getAttribute("data-feedback-id");
    if (id) return id;
    cur = cur.parentElement;
  }
  return "";
}

function collectMeta(el: Element): Meta {
  const rect = el.getBoundingClientRect();
  const text = (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 400);
  return {
    page: document.title || "",
    url: location.href.split("#")[0],
    route: location.pathname + location.search,
    section: nearestFeedbackId(el),
    feedbackId: nearestFeedbackId(el),
    selector: buildSelector(el),
    elementTag: el.tagName.toLowerCase(),
    elementText: text,
    componentName: nearestFeedbackId(el),
    boundingRect: {
      x: rect.x,
      y: rect.y,
      width: rect.width,
      height: rect.height,
      top: rect.top,
      left: rect.left,
    },
    viewport: { width: window.innerWidth, height: window.innerHeight },
    scrollPosition: { x: window.scrollX, y: window.scrollY },
  };
}

function redactSensitive(doc: Document) {
  doc.querySelectorAll("input, textarea").forEach((node) => {
    const input = node as HTMLInputElement | HTMLTextAreaElement;
    const type = (input.getAttribute("type") || "").toLowerCase();
    const name = `${input.getAttribute("name") || ""} ${input.id || ""}`;
    if (
      type === "password" ||
      /password|token|secret|api[_-]?key|authorization/i.test(name)
    ) {
      input.value = "";
      input.setAttribute("placeholder", "[hidden]");
    }
  });
}

async function captureScreenshot(meta: Meta) {
  const html2canvas = (await import("html2canvas")).default;
  const canvas = await html2canvas(document.body, {
    useCORS: true,
    allowTaint: true,
    scale: Math.min(window.devicePixelRatio || 1, 1.25),
    width: window.innerWidth,
    height: window.innerHeight,
    x: window.scrollX,
    y: window.scrollY,
    scrollX: -window.scrollX,
    scrollY: -window.scrollY,
    ignoreElements: (node) => {
      if (!(node instanceof HTMLElement)) return false;
      return Boolean(
        node.dataset.fbTool != null ||
          node.dataset.fbHighlight != null ||
          node.closest("[data-fb-tool]") ||
          node.closest("[data-fb-highlight]")
      );
    },
    onclone: (doc) => redactSensitive(doc),
  });

  const ctx = canvas.getContext("2d");
  if (ctx) {
    const r = meta.boundingRect;
    const scaleX = canvas.width / window.innerWidth;
    const scaleY = canvas.height / window.innerHeight;
    ctx.strokeStyle = "#c9a227";
    ctx.lineWidth = 3 * scaleX;
    ctx.strokeRect(
      r.left * scaleX,
      r.top * scaleY,
      r.width * scaleX,
      r.height * scaleY
    );
    const label = "FB";
    ctx.font = `bold ${Math.round(14 * scaleX)}px sans-serif`;
    const pad = 6 * scaleX;
    const tw = ctx.measureText(label).width + pad * 2;
    const th = 20 * scaleY;
    const lx = r.left * scaleX;
    const ly = Math.max(0, r.top * scaleY - th - 4);
    ctx.fillStyle = "#0b2e59";
    ctx.fillRect(lx, ly, tw, th);
    ctx.fillStyle = "#fff";
    ctx.fillText(label, lx + pad, ly + th * 0.72);
  }

  return canvas.toDataURL("image/png");
}

type Props = {
  userName?: string | null;
};

export function AdminFeedbackTool({ userName }: Props) {
  const [picking, setPicking] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [hoverBox, setHoverBox] = useState<{
    top: number;
    left: number;
    width: number;
    height: number;
    label: string;
  } | null>(null);
  const [comment, setComment] = useState("");
  const [category, setCategory] = useState("text");
  const [priority, setPriority] = useState("medium");
  const [clientName, setClientName] = useState(userName || "");
  const [saving, setSaving] = useState(false);
  const hoverEl = useRef<Element | null>(null);

  const stopPicking = useCallback(() => {
    setPicking(false);
    setHoverBox(null);
    hoverEl.current = null;
    document.body.classList.remove("fb-admin-picking");
  }, []);

  const startPicking = useCallback(() => {
    setPicking(true);
    document.body.classList.add("fb-admin-picking");
  }, []);

  useEffect(() => {
    if (!picking) return;

    const onMove = (e: MouseEvent) => {
      if (modalOpen) return;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      if (!el || isToolUi(el) || el === document.body) {
        setHoverBox(null);
        return;
      }
      hoverEl.current = el;
      const rect = el.getBoundingClientRect();
      setHoverBox({
        top: rect.top,
        left: rect.left,
        width: Math.max(rect.width, 2),
        height: Math.max(rect.height, 2),
        label:
          el.getAttribute("data-feedback-id") ||
          el.tagName.toLowerCase(),
      });
    };

    const onClick = (e: MouseEvent) => {
      if (modalOpen) return;
      if (isToolUi(e.target as Element)) return;
      e.preventDefault();
      e.stopPropagation();
      const el = document.elementFromPoint(e.clientX, e.clientY);
      if (!el || isToolUi(el)) return;
      setMeta(collectMeta(el));
      setComment("");
      setCategory("text");
      setPriority("medium");
      setModalOpen(true);
      stopPicking();
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") stopPicking();
    };

    document.addEventListener("mousemove", onMove, true);
    document.addEventListener("click", onClick, true);
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("mousemove", onMove, true);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("keydown", onKey, true);
    };
  }, [picking, modalOpen, stopPicking]);

  useEffect(() => {
    return () => document.body.classList.remove("fb-admin-picking");
  }, []);

  async function onSave() {
    if (!meta || !comment.trim()) {
      toast.error("กรุณากรอกรายละเอียด");
      return;
    }
    setSaving(true);
    try {
      let screenshot = "";
      try {
        screenshot = await captureScreenshot(meta);
      } catch {
        /* optional */
      }

      const res = await fetch("/api/admin/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...meta,
          comment: comment.trim(),
          category,
          priority,
          clientName: clientName.trim(),
          screenshot,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error || "บันทึกไม่สำเร็จ");
        return;
      }
      toast.success(`บันทึกแล้ว (${data.item?.id || "OK"})`);
      setModalOpen(false);
      setMeta(null);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      {picking && (
        <div
          data-fb-tool
          className="pointer-events-none fixed inset-x-0 top-0 z-[90] flex items-center justify-center gap-3 bg-navy/95 px-4 py-2.5 text-sm font-medium text-white"
        >
          <span>โหมดแจ้งแก้ไข: คลิกส่วนที่ต้องการในหลังบ้าน</span>
          <button
            type="button"
            data-fb-tool
            className="pointer-events-auto rounded-md border border-white/30 px-3 py-1 text-xs hover:bg-white/10"
            onClick={stopPicking}
          >
            ปิดโหมด
          </button>
        </div>
      )}

      {picking && hoverBox && (
        <div
          data-fb-highlight
          className="pointer-events-none fixed z-[89] rounded border-2 border-gold bg-gold/15 shadow-[0_0_0_1px_rgba(11,46,89,0.2)]"
          style={{
            top: hoverBox.top,
            left: hoverBox.left,
            width: hoverBox.width,
            height: hoverBox.height,
          }}
        >
          <span className="absolute -top-6 left-0 max-w-[240px] truncate rounded bg-navy px-2 py-0.5 text-[11px] font-semibold text-white">
            {hoverBox.label}
          </span>
        </div>
      )}

      <button
        type="button"
        data-fb-tool
        data-feedback-id="feedback-fab"
        onClick={() => (picking ? stopPicking() : startPicking())}
        className={cn(
          "fixed bottom-5 right-5 z-[95] inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold shadow-lg transition",
          picking
            ? "bg-gold text-navy hover:bg-gold/90"
            : "bg-navy text-white hover:bg-navy-light"
        )}
      >
        {picking ? <X className="h-4 w-4" /> : <Pencil className="h-4 w-4" />}
        แจ้งแก้ไข
      </button>

      <Dialog
        open={modalOpen}
        onOpenChange={(open) => {
          setModalOpen(open);
          if (!open) setMeta(null);
        }}
      >
        <DialogContent className="max-w-lg" data-fb-tool="">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageSquareWarning className="h-5 w-5 text-navy" />
              แจ้งแก้ไข (หลังบ้าน)
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-3" data-fb-tool="">
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
              ส่วน: {meta?.feedbackId || meta?.elementTag || "-"}
              <br />
              หน้า: {meta?.route || "-"}
            </div>

            <div className="space-y-1.5">
              <Label>รายละเอียดที่ต้องการแก้ไข</Label>
              <Textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="เช่น ปุ่มอัปโหลดควรใหญ่ขึ้น / ข้อความนี้ผิด"
                className="min-h-[100px]"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>ประเภท</Label>
                <Select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>ความสำคัญ</Label>
                <Select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                >
                  {Object.entries(PRIORITY_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>ชื่อลูกค้า</Label>
              <Input
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="ชื่อของคุณ"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalOpen(false)}
                disabled={saving}
              >
                ยกเลิก
              </Button>
              <Button type="button" onClick={onSave} disabled={saving}>
                {saving ? "กำลังบันทึก..." : "บันทึก"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
