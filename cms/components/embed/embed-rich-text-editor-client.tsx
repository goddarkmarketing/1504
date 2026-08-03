"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RichTextEditor } from "@/components/articles/rich-text-editor";

type InitPayload = {
  html?: string;
  title?: string;
  showDelete?: boolean;
};

function postToParent(payload: Record<string, unknown>) {
  try {
    window.parent?.postMessage(payload, "*");
  } catch {
    /* ignore */
  }
}

export function EmbedRichTextEditorClient() {
  const [ready, setReady] = useState(false);
  const [html, setHtml] = useState("");
  const [title, setTitle] = useState("เพิ่มเนื้อหา");
  const [showDelete, setShowDelete] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      const data = event.data;
      if (!data || typeof data !== "object") return;
      if (data.type !== "CMS_EMBED_RTE_INIT") return;
      const init = data as InitPayload & { type: string };
      setHtml(typeof init.html === "string" ? init.html : "");
      setTitle(String(init.title || "เพิ่มเนื้อหา"));
      setShowDelete(Boolean(init.showDelete));
      setReady(true);
    }
    window.addEventListener("message", onMessage);
    postToParent({ type: "CMS_EMBED_RTE_READY" });
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const hint = useMemo(
    () => "ใช้ตัวแก้ไขเดียวกับหน้าบทความ — บันทึกเมื่อแก้ไขเสร็จ",
    []
  );

  function onSave() {
    const clean = html.trim();
    if (!clean || clean === "<p></p>") {
      window.alert("กรุณาใส่เนื้อหา");
      return;
    }
    setSaving(true);
    postToParent({
      type: "CMS_INLINE_EDITOR_SAVE",
      html: clean,
    });
  }

  function onCancel() {
    postToParent({ type: "CMS_INLINE_EDITOR_CANCEL" });
  }

  function onDelete() {
    if (!window.confirm("ลบเนื้อหาที่แทรกนี้?")) return;
    postToParent({ type: "CMS_INLINE_EDITOR_DELETE" });
  }

  useEffect(() => {
    function onResult(event: MessageEvent) {
      const data = event.data;
      if (!data || typeof data !== "object") return;
      if (data.type !== "CMS_INLINE_EDITOR_SAVE_RESULT") return;
      setSaving(false);
      if (!data.ok && data.error) {
        window.alert(String(data.error));
      }
    }
    window.addEventListener("message", onResult);
    return () => window.removeEventListener("message", onResult);
  }, []);

  if (!ready) {
    return (
      <div className="flex min-h-[360px] items-center justify-center gap-2 bg-white text-sm text-slate-500">
        <Loader2 className="h-4 w-4 animate-spin" />
        กำลังโหลดตัวแก้ไข…
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-col bg-white p-3">
      <div className="mb-2">
        <h1 className="text-sm font-semibold text-slate-900">{title}</h1>
        <p className="text-xs text-slate-500">{hint}</p>
      </div>

      <div className="min-h-0 flex-1">
        <RichTextEditor
          value={html}
          onChange={setHtml}
          minHeightClassName="min-h-[220px]"
        />
      </div>

      <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
        <Button type="button" disabled={saving} onClick={onSave}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          บันทึกเนื้อหา
        </Button>
        <Button type="button" variant="outline" disabled={saving} onClick={onCancel}>
          ยกเลิก
        </Button>
        {showDelete ? (
          <Button
            type="button"
            variant="danger"
            disabled={saving}
            onClick={onDelete}
          >
            <Trash2 className="h-4 w-4" />
            ลบ
          </Button>
        ) : null}
      </div>
    </div>
  );
}
