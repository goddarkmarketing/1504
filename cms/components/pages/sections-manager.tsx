"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import type { Section, SectionType } from "@prisma/client";
import { Prisma } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { sectionTypeOptions } from "@/lib/constants";
import {
  SectionSettingsEditor,
  parseSettings,
  type SettingsMap,
} from "@/components/pages/section-settings-editor";

type SectionLocal = Omit<Section, "settings"> & { settings: SettingsMap };

type Props = {
  pageId: string;
  initialSections: Section[];
};

function toLocal(section: Section): SectionLocal {
  return { ...section, settings: parseSettings(section.settings) };
}

export function SectionsManager({ pageId, initialSections }: Props) {
  const router = useRouter();
  const [sections, setSections] = useState<SectionLocal[]>(
    initialSections.map(toLocal)
  );
  const [adding, setAdding] = useState(false);
  const [newType, setNewType] = useState<SectionType>("CUSTOM");
  const [busyId, setBusyId] = useState<string | null>(null);

  async function addSection() {
    setAdding(true);
    const res = await fetch(`/api/admin/pages/${pageId}/sections`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: newType, title: `Section ${sections.length + 1}` }),
    });
    const data = await res.json();
    setAdding(false);
    if (!res.ok) {
      toast.error(data.error || "เพิ่ม section ไม่สำเร็จ");
      return;
    }
    setSections((prev) => [...prev, toLocal(data)]);
    toast.success("เพิ่ม section แล้ว");
    router.refresh();
  }

  async function saveSection(section: SectionLocal) {
    setBusyId(section.id);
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
    setBusyId(null);
    if (!res.ok) {
      const data = await res.json();
      toast.error(data.error || "บันทึกไม่สำเร็จ");
      return;
    }
    toast.success("บันทึกส่วนแล้ว");
    router.refresh();
  }

  async function toggleVisible(section: SectionLocal) {
    const next = { ...section, isVisible: !section.isVisible };
    setSections((prev) => prev.map((s) => (s.id === section.id ? next : s)));
    const res = await fetch(`/api/admin/sections/${section.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isVisible: next.isVisible }),
    });
    if (!res.ok) {
      setSections((prev) => prev.map((s) => (s.id === section.id ? section : s)));
      toast.error("อัปเดตการแสดงผลไม่สำเร็จ");
      return;
    }
    router.refresh();
  }

  async function removeSection(id: string) {
    if (!confirm("ลบส่วนนี้?")) return;
    setBusyId(id);
    const res = await fetch(`/api/admin/sections/${id}`, { method: "DELETE" });
    setBusyId(null);
    if (!res.ok) {
      toast.error("ลบไม่สำเร็จ");
      return;
    }
    setSections((prev) => prev.filter((s) => s.id !== id));
    toast.success("ลบส่วนแล้ว");
    router.refresh();
  }

  async function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= sections.length) return;
    const next = [...sections];
    const tmp = next[index];
    next[index] = next[target];
    next[target] = tmp;
    setSections(next);

    const res = await fetch("/api/admin/sections/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pageId, orderedIds: next.map((s) => s.id) }),
    });
    if (!res.ok) {
      toast.error("เรียงลำดับไม่สำเร็จ");
      setSections(sections);
      return;
    }
    router.refresh();
  }

  function updateLocal(id: string, patch: Partial<SectionLocal>) {
    setSections((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 space-y-0">
        <CardTitle className="text-base">ส่วนของหน้า ({sections.length})</CardTitle>
        <div className="flex items-center gap-2">
          <Select
            value={newType}
            onChange={(e) => setNewType(e.target.value as SectionType)}
            className="w-40"
          >
            {sectionTypeOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
          <Button type="button" size="sm" onClick={addSection} disabled={adding}>
            {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            เพิ่ม
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {sections.length === 0 && (
          <p className="text-sm text-slate-500">ยังไม่มีส่วน — กดเพิ่มเพื่อเริ่มต้น</p>
        )}
        {sections.map((section, index) => (
          <div
            key={section.id}
            className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/50 p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge variant="muted">#{index + 1}</Badge>
                <Badge>{section.type}</Badge>
                {!section.isVisible && <Badge variant="warning">ซ่อน</Badge>}
              </div>
              <div className="flex flex-wrap gap-1">
                <Button type="button" size="icon" variant="ghost" onClick={() => move(index, -1)}>
                  <ArrowUp className="h-4 w-4" />
                </Button>
                <Button type="button" size="icon" variant="ghost" onClick={() => move(index, 1)}>
                  <ArrowDown className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  onClick={() => toggleVisible(section)}
                >
                  {section.isVisible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  onClick={() => removeSection(section.id)}
                  disabled={busyId === section.id}
                >
                  <Trash2 className="h-4 w-4 text-red-600" />
                </Button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>ประเภท</Label>
                <Select
                  value={section.type}
                  onChange={(e) =>
                    updateLocal(section.id, { type: e.target.value as SectionType })
                  }
                >
                  {sectionTypeOptions.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <Label>หัวข้อ</Label>
                <Input
                  value={section.title || ""}
                  onChange={(e) => updateLocal(section.id, { title: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>คำอธิบายสั้น</Label>
              <Input
                value={section.subtitle || ""}
                onChange={(e) => updateLocal(section.id, { subtitle: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>เนื้อหา</Label>
              <Textarea
                value={section.body || ""}
                onChange={(e) => updateLocal(section.id, { body: e.target.value })}
                className="min-h-[100px]"
              />
            </div>

            <SectionSettingsEditor
              type={section.type}
              settings={section.settings}
              onChange={(settings) => updateLocal(section.id, { settings })}
            />

            <Button
              type="button"
              size="sm"
              onClick={() => saveSection(section)}
              disabled={busyId === section.id}
            >
              {busyId === section.id && <Loader2 className="h-4 w-4 animate-spin" />}
              บันทึกส่วนนี้
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
