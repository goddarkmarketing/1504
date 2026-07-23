"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, X } from "lucide-react";
import { toast } from "sonner";
import type { Section } from "@prisma/client";
import { Prisma } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  SectionSettingsEditor,
  parseSettings,
  type SettingsMap,
} from "@/components/pages/section-settings-editor";
import {
  sectionFieldHint,
  sectionUsesBody,
  sectionUsesSubtitle,
  sectionUsesTitle,
} from "@/lib/section-fields";

type SectionLocal = Omit<Section, "settings"> & { settings: SettingsMap };

type Props = {
  sectionId: string | null;
  open: boolean;
  iframeRef: React.RefObject<HTMLIFrameElement | null>;
  onClose: () => void;
  onRevert: () => void;
};

export function SectionEditDrawer({
  sectionId,
  open,
  iframeRef,
  onClose,
  onRevert,
}: Props) {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [section, setSection] = useState<SectionLocal | null>(null);
  const savedRef = useRef(false);

  useEffect(() => {
    if (!open || !sectionId) {
      setSection(null);
      return;
    }
    savedRef.current = false;
    setLoading(true);
    fetch(`/api/admin/sections/${sectionId}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "โหลดไม่สำเร็จ");
        setSection({ ...data, settings: parseSettings(data.settings) });
      })
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, [open, sectionId]);

  useEffect(() => {
    if (!open || !section) return;
    const win = iframeRef.current?.contentWindow;
    if (!win) return;

    const timer = window.setTimeout(() => {
      win.postMessage({ type: "CMS_PREVIEW_SECTION", section }, "*");
    }, 60);

    return () => window.clearTimeout(timer);
  }, [section, open, iframeRef]);

  async function save() {
    if (!section) return;
    setSaving(true);
    const res = await fetch(`/api/admin/sections/${section.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: section.type,
        title: section.title,
        subtitle: section.subtitle,
        body: section.body,
        settings: section.settings as Prisma.InputJsonValue,
        isVisible: section.isVisible,
      }),
    });
    setSaving(false);
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "บันทึกไม่สำเร็จ");
      return;
    }
    savedRef.current = true;
    toast.success("บันทึกแล้ว");

    const saved = { ...data, settings: parseSettings(data.settings) };
    const win = iframeRef.current?.contentWindow;
    if (win) {
      win.postMessage({ type: "CMS_PREVIEW_SECTION", section: saved }, "*");
    }

    onClose();
  }

  function handleClose() {
    onClose();
    if (!savedRef.current) {
      onRevert();
    }
  }

  if (!open) return null;

  return (
    <div className="fixed bottom-0 right-0 top-16 z-[100] flex">
      <aside className="relative flex h-full w-[22rem] max-w-[calc(100vw-4rem)] flex-col border-l border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <div>
            <h3 className="text-base font-semibold text-slate-900">แก้ไขส่วนเนื้อหา</h3>
            <p className="text-xs text-slate-500">เห็นผลทันทีในตัวอย่าง</p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {loading || !section ? (
            <div className="flex justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-navy" />
            </div>
          ) : (
            <div className="space-y-3">
              <div className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                ตัวอย่างอัปเดตแบบเรียลไทม์ขณะพิมพ์
              </div>
              <div className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                ประเภท: <strong>{section.type}</strong>
              </div>
              {(() => {
                const hints = sectionFieldHint(section.type, section.settings);
                const showTitle = sectionUsesTitle(section.type, section.settings);
                const showBody = sectionUsesBody(section.type, section.settings);
                const showSubtitle = sectionUsesSubtitle(section.type, section.settings);

                return (
                  <>
                    {showTitle && (
                      <div className="space-y-1.5">
                        <Label className="text-xs">{showBody ? "หัวข้อ (ภายในระบบ)" : "หัวข้อ"}</Label>
                        <Input
                          value={section.title || ""}
                          onChange={(e) => setSection({ ...section, title: e.target.value })}
                        />
                        {hints.title && (
                          <p className="text-[11px] text-slate-500">{hints.title}</p>
                        )}
                      </div>
                    )}
                    {showSubtitle && (
                      <div className="space-y-1.5">
                        <Label className="text-xs">
                          {section.type === "FEATURE" ? "ป้ายเล็กเหนือหัวข้อ" : "คำอธิบายสั้น"}
                        </Label>
                        <Input
                          value={section.subtitle || ""}
                          onChange={(e) =>
                            setSection({ ...section, subtitle: e.target.value })
                          }
                        />
                        {hints.subtitle && (
                          <p className="text-[11px] text-slate-500">{hints.subtitle}</p>
                        )}
                      </div>
                    )}
                    {showBody && (
                      <div className="space-y-1.5">
                        <Label className="text-xs">เนื้อหา</Label>
                        <Textarea
                          value={section.body || ""}
                          onChange={(e) => setSection({ ...section, body: e.target.value })}
                          className="min-h-[160px] font-mono text-sm"
                        />
                        {hints.body && (
                          <p className="text-[11px] text-slate-500">{hints.body}</p>
                        )}
                      </div>
                    )}
                  </>
                );
              })()}
              <SectionSettingsEditor
                type={section.type}
                settings={section.settings}
                onChange={(settings) =>
                  setSection((prev) => (prev ? { ...prev, settings } : prev))
                }
              />
            </div>
          )}
        </div>

        <div className="flex gap-2 border-t border-slate-200 p-3">
          <Button type="button" variant="outline" className="flex-1" onClick={handleClose}>
            ยกเลิก
          </Button>
          <Button type="button" className="flex-1" onClick={save} disabled={saving || !section}>
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            บันทึก
          </Button>
        </div>
      </aside>
    </div>
  );
}
