"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Plus, Trash2 } from "lucide-react";
import type { SectionType } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MediaPicker } from "@/components/media/media-picker";
import {
  LucideIconPicker,
  LucideIconView,
} from "@/components/plans/lucide-icon-picker";
import { cn } from "@/lib/utils";

export type SettingsMap = Record<string, unknown>;

type Props = {
  type: SectionType;
  settings: SettingsMap;
  onChange: (next: SettingsMap) => void;
};

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function asObj(value: unknown): SettingsMap {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as SettingsMap)
    : {};
}

function ImageField({
  label,
  url,
  onChange,
}: {
  label: string;
  url?: string;
  onChange: (url: string) => void;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Input
        value={url || ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder="/uploads/... หรือ URL"
      />
      <MediaPicker
        previewUrl={url || null}
        triggerLabel="เลือกจากคลัง"
        onSelect={(media) => onChange(media?.url || "")}
      />
    </div>
  );
}

function itemSummary(item: SettingsMap, fields: { key: string }[], index: number) {
  const preferred = ["title", "label", "q", "question", "name", "quote", "step", "value"];
  for (const key of preferred) {
    if (fields.some((f) => f.key === key) && item[key]) {
      return String(item[key]);
    }
  }
  for (const field of fields) {
    if (field.key === "icon") continue;
    const value = item[field.key];
    if (value != null && String(value).trim()) return String(value);
  }
  return `รายการใหม่ #${index + 1}`;
}

function ItemListEditor({
  title,
  items,
  fields,
  onChange,
  blank,
}: {
  title: string;
  items: SettingsMap[];
  fields: { key: string; label: string; multiline?: boolean }[];
  onChange: (items: SettingsMap[]) => void;
  blank: SettingsMap;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pendingOpenRef = useRef<number | null>(null);

  useEffect(() => {
    if (pendingOpenRef.current == null) return;
    const index = pendingOpenRef.current;
    pendingOpenRef.current = null;
    setOpenIndex(index);
    window.requestAnimationFrame(() => {
      rowRefs.current[index]?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }, [items.length]);

  function addItem() {
    const nextItem: SettingsMap = { ...blank };
    // Prefill common defaults so the new row is visibly useful
    if ("step" in blank && !nextItem.step) {
      nextItem.step = String(items.length + 1);
    }
    if ("icon" in blank && !nextItem.icon) {
      nextItem.icon = "check";
    }
    if ("title" in blank && !nextItem.title) {
      nextItem.title = `รายการใหม่ ${items.length + 1}`;
    }
    if ("label" in blank && !nextItem.label) {
      nextItem.label = `รายการใหม่ ${items.length + 1}`;
    }
    if ("q" in blank && !nextItem.q) {
      nextItem.q = `คำถามใหม่ ${items.length + 1}`;
    }

    const nextItems = [...items, nextItem];
    pendingOpenRef.current = nextItems.length - 1;
    onChange(nextItems);
    setOpenIndex(nextItems.length - 1);
  }

  function removeItem(index: number) {
    onChange(items.filter((_, i) => i !== index));
    setOpenIndex((current) => {
      if (current == null) return null;
      if (current === index) return null;
      if (current > index) return current - 1;
      return current;
    });
  }

  return (
    <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-3">
      <div className="flex items-center justify-between gap-2">
        <Label className="text-sm font-semibold">
          {title}
          <span className="ml-1.5 font-normal text-slate-400">({items.length})</span>
        </Label>
        <Button type="button" size="sm" variant="outline" className="h-8" onClick={addItem}>
          <Plus className="h-4 w-4" />
          เพิ่ม
        </Button>
      </div>

      {items.length === 0 ? (
        <p className="rounded-md border border-dashed border-slate-200 bg-slate-50 px-3 py-4 text-center text-xs text-slate-500">
          ยังไม่มีรายการ — กด &quot;เพิ่ม&quot; เพื่อสร้าง
        </p>
      ) : (
        <div className="space-y-1.5">
          {items.map((item, index) => {
            const open = openIndex === index;
            const summary = itemSummary(item, fields, index);
            const hasIcon = fields.some((f) => f.key === "icon");

            return (
              <div
                key={index}
                ref={(el) => {
                  rowRefs.current[index] = el;
                }}
                className={cn(
                  "overflow-hidden rounded-md border bg-slate-50",
                  open ? "border-navy/40 ring-1 ring-navy/15" : "border-slate-200"
                )}
              >
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    className="flex min-w-0 flex-1 items-center gap-2 px-2.5 py-2 text-left hover:bg-white/70"
                    onClick={() => setOpenIndex(open ? null : index)}
                  >
                    {hasIcon && (
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white">
                        <LucideIconView
                          name={String(item.icon || "check")}
                          className="h-3.5 w-3.5 text-navy"
                        />
                      </span>
                    )}
                    <span className="min-w-0 flex-1 truncate text-sm text-slate-800">
                      {summary}
                    </span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 shrink-0 text-slate-400 transition-transform",
                        open && "rotate-180"
                      )}
                    />
                  </button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="mr-1 h-8 w-8 shrink-0"
                    onClick={() => removeItem(index)}
                    title="ลบรายการ"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-red-600" />
                  </Button>
                </div>

                {open && (
                  <div className="space-y-2 border-t border-slate-200 bg-white p-3">
                    {fields.map((field) =>
                      field.key === "icon" ? (
                        <div key={field.key} className="space-y-1">
                          <Label className="text-xs">
                            {field.label.replace(/\s*\(lucide\)\s*/i, "") || "ไอคอน"}
                          </Label>
                          <LucideIconPicker
                            value={String(item.icon || "check")}
                            onChange={(icon) => {
                              const next = [...items];
                              next[index] = { ...item, icon };
                              onChange(next);
                            }}
                          />
                        </div>
                      ) : field.multiline ? (
                        <div key={field.key} className="space-y-1">
                          <Label className="text-xs">{field.label}</Label>
                          <Textarea
                            value={String(item[field.key] ?? "")}
                            onChange={(e) => {
                              const next = [...items];
                              next[index] = { ...item, [field.key]: e.target.value };
                              onChange(next);
                            }}
                            className="min-h-[72px]"
                          />
                        </div>
                      ) : (
                        <div key={field.key} className="space-y-1">
                          <Label className="text-xs">{field.label}</Label>
                          <Input
                            value={String(item[field.key] ?? "")}
                            onChange={(e) => {
                              const next = [...items];
                              next[index] = { ...item, [field.key]: e.target.value };
                              onChange(next);
                            }}
                          />
                        </div>
                      )
                    )}
                    {"imageUrl" in blank && (
                      <ImageField
                        label="รูปภาพ"
                        url={String(item.imageUrl || "")}
                        onChange={(url) => {
                          const next = [...items];
                          next[index] = { ...item, imageUrl: url };
                          onChange(next);
                        }}
                      />
                    )}
                    {"features" in blank && Array.isArray(item.features) && (
                      <div className="space-y-1">
                        <Label className="text-xs">จุดเด่น (บรรทัดละ 1 ข้อ)</Label>
                        <Textarea
                          value={asArray<string>(item.features).join("\n")}
                          onChange={(e) => {
                            const next = [...items];
                            next[index] = {
                              ...item,
                              features: e.target.value
                                .split("\n")
                                .map((s) => s.trim())
                                .filter(Boolean),
                            };
                            onChange(next);
                          }}
                          className="min-h-[72px]"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function SectionSettingsEditor({ type, settings, onChange }: Props) {
  const patch = (partial: SettingsMap) => onChange({ ...settings, ...partial });

  if (type === "HERO") {
    // Subpage heroes only have title + subtitle on the frontend.
    if (String(settings.variant || "") === "subpage") {
      return null;
    }

    const stats = asArray<SettingsMap>(settings.stats);
    const floatCards = asArray<SettingsMap>(settings.floatCards);
    const primary = asObj(settings.primaryCta);
    const secondary = asObj(settings.secondaryCta);
    return (
      <div className="space-y-4 rounded-lg border border-navy/20 bg-white p-4">
        <p className="text-sm font-semibold text-navy">ตั้งค่า Hero หน้าแรก</p>
        <div className="space-y-2">
          <Label>หัวข้อ (รองรับ HTML)</Label>
          <Textarea
            value={String(settings.titleHtml || "")}
            onChange={(e) => patch({ titleHtml: e.target.value })}
            className="min-h-[80px]"
          />
        </div>
        <ImageField
          label="รูป Hero"
          url={String(settings.imageUrl || "")}
          onChange={(imageUrl) => patch({ imageUrl })}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>ปุ่มหลัก</Label>
            <Input
              value={String(primary.label || "")}
              onChange={(e) => patch({ primaryCta: { ...primary, label: e.target.value } })}
              placeholder="ข้อความปุ่ม"
            />
            <Input
              value={String(primary.href || "")}
              onChange={(e) => patch({ primaryCta: { ...primary, href: e.target.value } })}
              placeholder="ลิงก์"
            />
          </div>
          <div className="space-y-2">
            <Label>ปุ่มรอง</Label>
            <Input
              value={String(secondary.label || "")}
              onChange={(e) =>
                patch({ secondaryCta: { ...secondary, label: e.target.value } })
              }
              placeholder="ข้อความปุ่ม"
            />
            <Input
              value={String(secondary.href || "")}
              onChange={(e) =>
                patch({ secondaryCta: { ...secondary, href: e.target.value } })
              }
              placeholder="ลิงก์"
            />
          </div>
        </div>
        <ItemListEditor
          title="สถิติ"
          items={stats}
          fields={[
            { key: "value", label: "ตัวเลข" },
            { key: "label", label: "คำอธิบาย" },
          ]}
          blank={{ value: "", label: "" }}
          onChange={(next) => patch({ stats: next })}
        />
        <ItemListEditor
          title="การ์ดลอย"
          items={floatCards}
          fields={[
            { key: "title", label: "หัวข้อ" },
            { key: "subtitle", label: "คำอธิบาย" },
            { key: "href", label: "ลิงก์" },
          ]}
          blank={{ title: "", subtitle: "", href: "", imageUrl: "" }}
          onChange={(next) => patch({ floatCards: next })}
        />
      </div>
    );
  }

  if (type === "ABOUT") {
    const agent = asObj(settings.agent);
    const bullets = asArray<string>(settings.bullets);
    const agentStats = asArray<SettingsMap>(agent.stats);
    return (
      <div className="space-y-4 rounded-lg border border-navy/20 bg-white p-4">
        <p className="text-sm font-semibold text-navy">ตั้งค่าเกี่ยวกับเรา / ตัวแทน</p>
        <div className="space-y-2">
          <Label>ชื่อตัวแทน</Label>
          <Input
            value={String(agent.name || "")}
            onChange={(e) => patch({ agent: { ...agent, name: e.target.value } })}
          />
        </div>
        <div className="space-y-2">
          <Label>บทบาท / คำอธิบายสั้น</Label>
          <Textarea
            value={String(agent.role || "")}
            onChange={(e) => patch({ agent: { ...agent, role: e.target.value } })}
          />
        </div>
        <ImageField
          label="รูป Avatar"
          url={String(agent.avatarUrl || "")}
          onChange={(avatarUrl) => patch({ agent: { ...agent, avatarUrl } })}
        />
        <ImageField
          label="รูปโปรไฟล์"
          url={String(agent.photoUrl || "")}
          onChange={(photoUrl) => patch({ agent: { ...agent, photoUrl } })}
        />
        <ItemListEditor
          title="ข้อมูลตัวแทน (แถวสถิติ)"
          items={agentStats}
          fields={[
            { key: "label", label: "หัวข้อ" },
            { key: "value", label: "ค่า" },
          ]}
          blank={{ label: "", value: "" }}
          onChange={(stats) => patch({ agent: { ...agent, stats } })}
        />
        <div className="space-y-2">
          <Label>จุดเด่น (บรรทัดละ 1 ข้อ)</Label>
          <Textarea
            value={bullets.join("\n")}
            onChange={(e) =>
              patch({
                bullets: e.target.value
                  .split("\n")
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
          />
        </div>
      </div>
    );
  }

  if (type === "SERVICE") {
    return (
      <div className="space-y-4 rounded-lg border border-navy/20 bg-white p-4">
        <p className="text-sm font-semibold text-navy">ตั้งค่าบริการ</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>ปุ่มดูทั้งหมด — ข้อความ</Label>
            <Input
              value={String(settings.viewAllLabel || "")}
              onChange={(e) => patch({ viewAllLabel: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>ปุ่มดูทั้งหมด — ลิงก์</Label>
            <Input
              value={String(settings.viewAllHref || "")}
              onChange={(e) => patch({ viewAllHref: e.target.value })}
            />
          </div>
        </div>
        <ItemListEditor
          title="การ์ดบริการ"
          items={asArray<SettingsMap>(settings.items)}
          fields={[
            { key: "icon", label: "ไอคอน (lucide)" },
            { key: "title", label: "หัวข้อ" },
            { key: "body", label: "รายละเอียด", multiline: true },
            { key: "href", label: "ลิงก์" },
          ]}
          blank={{ icon: "heart", title: "", body: "", href: "services.html", featured: false }}
          onChange={(items) => patch({ items })}
        />
      </div>
    );
  }

  if (type === "PLANS") {
    return (
      <div className="space-y-4 rounded-lg border border-navy/20 bg-white p-4">
        <p className="text-sm font-semibold text-navy">ตั้งค่าแผนแนะนำ</p>
        <p className="text-xs text-slate-500">
          การ์ดแผนประกันแก้ไขได้ที่เมนู &quot;แผนประกัน&quot; ทางซ้าย
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>ปุ่มดูทั้งหมด — ข้อความ</Label>
            <Input
              value={String(settings.viewAllLabel || "")}
              onChange={(e) => patch({ viewAllLabel: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>ปุ่มดูทั้งหมด — ลิงก์</Label>
            <Input
              value={String(settings.viewAllHref || "")}
              onChange={(e) => patch({ viewAllHref: e.target.value })}
            />
          </div>
        </div>
      </div>
    );
  }

  if (type === "PROCESS") {
    return (
      <div className="space-y-4 rounded-lg border border-navy/20 bg-white p-4">
        <p className="text-sm font-semibold text-navy">ตั้งค่าขั้นตอน</p>
        <ItemListEditor
          title="ขั้นตอน"
          items={asArray<SettingsMap>(settings.items)}
          fields={[
            { key: "step", label: "ป้ายขั้น" },
            { key: "icon", label: "ไอคอน" },
            { key: "title", label: "หัวข้อ" },
            { key: "body", label: "รายละเอียด", multiline: true },
          ]}
          blank={{ step: "", icon: "check", title: "", body: "" }}
          onChange={(items) => patch({ items })}
        />
      </div>
    );
  }

  if (type === "REVIEW") {
    return (
      <div className="space-y-4 rounded-lg border border-navy/20 bg-white p-4">
        <p className="text-sm font-semibold text-navy">ตั้งค่ารีวิว</p>
        <ItemListEditor
          title="รีวิวลูกค้า"
          items={asArray<SettingsMap>(settings.items)}
          fields={[
            { key: "quote", label: "ข้อความ", multiline: true },
            { key: "name", label: "ชื่อ" },
            { key: "role", label: "อาชีพ" },
            { key: "avatarUrl", label: "URL รูป" },
          ]}
          blank={{ quote: "", name: "", role: "", avatarUrl: "", rating: 5 }}
          onChange={(items) => patch({ items })}
        />
      </div>
    );
  }

  if (type === "ONLINE_BUY") {
    return (
      <div className="space-y-4 rounded-lg border border-navy/20 bg-white p-4">
        <p className="text-sm font-semibold text-navy">ตั้งค่าซื้อออนไลน์</p>
        <ItemListEditor
          title="พาร์ทเนอร์"
          items={asArray<SettingsMap>(settings.items)}
          fields={[
            { key: "label", label: "ชื่อ" },
            { key: "sub", label: "คำอธิบาย" },
            { key: "href", label: "ลิงก์" },
          ]}
          blank={{ label: "", sub: "", href: "", imageUrl: "" }}
          onChange={(items) => patch({ items })}
        />
      </div>
    );
  }

  if (type === "CTA") {
    return (
      <div className="space-y-4 rounded-lg border border-navy/20 bg-white p-4">
        <p className="text-sm font-semibold text-navy">ตั้งค่าแถบติดต่อ</p>
        <ImageField
          label="รูปตัวแทน"
          url={String(settings.avatarUrl || "")}
          onChange={(avatarUrl) => patch({ avatarUrl })}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>เบอร์โทร</Label>
            <Input
              value={String(settings.phone || "")}
              onChange={(e) => patch({ phone: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>ข้อความปุ่ม LINE</Label>
            <Input
              value={String(settings.lineLabel || "")}
              onChange={(e) => patch({ lineLabel: e.target.value })}
            />
            <Input
              value={String(settings.lineUrl || "")}
              onChange={(e) => patch({ lineUrl: e.target.value })}
              placeholder="URL LINE"
            />
          </div>
        </div>
      </div>
    );
  }

  if (type === "FAQ") {
    return (
      <div className="space-y-4 rounded-lg border border-navy/20 bg-white p-4">
        <p className="text-sm font-semibold text-navy">ตั้งค่า FAQ</p>
        <ItemListEditor
          title="คำถาม-คำตอบ"
          items={asArray<SettingsMap>(settings.items)}
          fields={[
            { key: "q", label: "คำถาม" },
            { key: "a", label: "คำตอบ", multiline: true },
          ]}
          blank={{ q: "", a: "" }}
          onChange={(items) => patch({ items })}
        />
      </div>
    );
  }

  if (type === "FEATURE") {
    const cta = asObj(settings.cta);
    return (
      <div className="space-y-4 rounded-lg border border-navy/20 bg-white p-4">
        <p className="text-sm font-semibold text-navy">ตั้งค่าจุดเด่น / Why choose</p>
        <div className="space-y-2">
          <Label>หัวข้อ (HTML)</Label>
          <Textarea
            value={String(settings.titleHtml || "")}
            onChange={(e) => patch({ titleHtml: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label>จุดเด่น (บรรทัดละ 1 ข้อ)</Label>
          <Textarea
            value={asArray<string>(settings.bullets).join("\n")}
            onChange={(e) =>
              patch({
                bullets: e.target.value
                  .split("\n")
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
          />
        </div>
        <ItemListEditor
          title="การ์ด"
          items={asArray<SettingsMap>(settings.cards)}
          fields={[
            { key: "title", label: "หัวข้อ" },
            { key: "meta", label: "คำอธิบาย" },
            { key: "icon", label: "ไอคอน" },
          ]}
          blank={{ title: "", meta: "", icon: "award", active: false }}
          onChange={(cards) => patch({ cards })}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>ปุ่ม CTA — ข้อความ</Label>
            <Input
              value={String(cta.label || "")}
              onChange={(e) => patch({ cta: { ...cta, label: e.target.value } })}
            />
          </div>
          <div className="space-y-2">
            <Label>ปุ่ม CTA — ลิงก์</Label>
            <Input
              value={String(cta.href || "")}
              onChange={(e) => patch({ cta: { ...cta, href: e.target.value } })}
            />
          </div>
        </div>
      </div>
    );
  }

  if (type === "CONTACT") {
    const agent = asObj(settings.agent);
    return (
      <div className="space-y-4 rounded-lg border border-navy/20 bg-white p-4">
        <p className="text-sm font-semibold text-navy">ตั้งค่าการ์ดตัวแทน</p>
        <div className="space-y-2">
          <Label>ชื่อ</Label>
          <Input
            value={String(agent.name || "")}
            onChange={(e) => patch({ agent: { ...agent, name: e.target.value } })}
          />
        </div>
        <div className="space-y-2">
          <Label>ตำแหน่ง</Label>
          <Input
            value={String(agent.title || "")}
            onChange={(e) => patch({ agent: { ...agent, title: e.target.value } })}
          />
        </div>
        <div className="space-y-2">
          <Label>คำอธิบาย</Label>
          <Textarea
            value={String(agent.desc || "")}
            onChange={(e) => patch({ agent: { ...agent, desc: e.target.value } })}
          />
        </div>
        <ImageField
          label="รูปตัวแทน"
          url={String(agent.avatarUrl || "")}
          onChange={(avatarUrl) => patch({ agent: { ...agent, avatarUrl } })}
        />
      </div>
    );
  }

  if (type === "CUSTOM") {
    const key = String(settings.key || "");

    if (
      key === "featured_heading" ||
      key === "list_heading" ||
      key === "life_intro" ||
      key === "nonlife_intro" ||
      key === "downloads" ||
      key === "legal_body"
    ) {
      return null;
    }

    if (key === "client_videos" || key === "articles_teaser") {
      return (
        <div className="space-y-4 rounded-lg border border-navy/20 bg-white p-4">
          <p className="text-sm font-semibold text-navy">
            {key === "client_videos" ? "ตั้งค่าปุ่มดูวิดีโอ" : "ตั้งค่าปุ่มดูบทความ"}
          </p>
          {key === "articles_teaser" && (
            <p className="text-xs text-slate-500">
              การ์ดบทความแก้ไขได้ที่เมนู &quot;บทความ&quot; ทางซ้าย
            </p>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>ปุ่มดูทั้งหมด — ข้อความ</Label>
              <Input
                value={String(settings.viewAllLabel || "")}
                onChange={(e) => patch({ viewAllLabel: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>ปุ่มดูทั้งหมด — ลิงก์</Label>
              <Input
                value={String(settings.viewAllHref || "")}
                onChange={(e) => patch({ viewAllHref: e.target.value })}
              />
            </div>
          </div>
        </div>
      );
    }

    if (key === "customer_services") {
      return (
        <div className="space-y-4 rounded-lg border border-navy/20 bg-white p-4">
          <p className="text-sm font-semibold text-navy">ตั้งค่าบริการลูกค้า</p>
          <ItemListEditor
            title="การ์ดบริการ"
            items={asArray<SettingsMap>(settings.items)}
            fields={[
              { key: "icon", label: "ไอคอน" },
              { key: "title", label: "หัวข้อ" },
              { key: "body", label: "รายละเอียด", multiline: true },
              { key: "href", label: "ลิงก์" },
            ]}
            blank={{ icon: "file-text", title: "", body: "", href: "contact.html" }}
            onChange={(items) => patch({ items })}
          />
        </div>
      );
    }

    if (key === "quote_form") {
      return (
        <div className="space-y-4 rounded-lg border border-navy/20 bg-white p-4">
          <p className="text-sm font-semibold text-navy">ตั้งค่าฟอร์มขอใบเสนอราคา</p>
          <div className="space-y-2">
            <Label>ป้ายด้านบน</Label>
            <Input
              value={String(settings.badge || "")}
              onChange={(e) => patch({ badge: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>หัวข้อ (HTML)</Label>
            <Textarea
              value={String(settings.titleHtml || "")}
              onChange={(e) => patch({ titleHtml: e.target.value })}
              className="min-h-[80px]"
            />
          </div>
          <div className="space-y-2">
            <Label>จุดเด่น (บรรทัดละ 1 ข้อ)</Label>
            <Textarea
              value={asArray<string>(settings.features).join("\n")}
              onChange={(e) =>
                patch({
                  features: e.target.value
                    .split("\n")
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
            />
          </div>
        </div>
      );
    }

    if (key === "career_pinned") {
      const cta = asObj(settings.cta);
      return (
        <div className="space-y-4 rounded-lg border border-navy/20 bg-white p-4">
          <p className="text-sm font-semibold text-navy">ตั้งค่าแบนเนอร์ร่วมงาน</p>
          <div className="space-y-2">
            <Label>ป้ายด้านบน (eyebrow)</Label>
            <Input
              value={String(settings.eyebrow || "")}
              onChange={(e) => patch({ eyebrow: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>หัวข้อหลัก (HTML)</Label>
            <Textarea
              value={String(settings.titleHtml || "")}
              onChange={(e) => patch({ titleHtml: e.target.value })}
              className="min-h-[80px]"
            />
          </div>
          <ItemListEditor
            title="จุดเด่น"
            items={asArray<SettingsMap>(settings.features)}
            fields={[
              { key: "icon", label: "ไอคอน (lucide)" },
              { key: "label", label: "ข้อความ" },
            ]}
            blank={{ icon: "check", label: "" }}
            onChange={(features) => patch({ features })}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>ปุ่ม CTA — ข้อความ</Label>
              <Input
                value={String(cta.label || "")}
                onChange={(e) => patch({ cta: { ...cta, label: e.target.value } })}
              />
            </div>
            <div className="space-y-2">
              <Label>ปุ่ม CTA — ลิงก์</Label>
              <Input
                value={String(cta.href || "")}
                onChange={(e) => patch({ cta: { ...cta, href: e.target.value } })}
              />
            </div>
          </div>
          <ImageField
            label="รูปด้านขวา"
            url={String(settings.imageUrl || "")}
            onChange={(imageUrl) => patch({ imageUrl })}
          />
        </div>
      );
    }

    if (key === "insurance_types") {
      return (
        <div className="space-y-4 rounded-lg border border-navy/20 bg-white p-4">
          <p className="text-sm font-semibold text-navy">ตั้งค่าประเภทประกัน</p>
          <ItemListEditor
            title="รายการประเภท"
            items={asArray<SettingsMap>(settings.items)}
            fields={[
              { key: "title", label: "ชื่อประเภท" },
              { key: "href", label: "ลิงก์" },
            ]}
            blank={{ title: "", href: "" }}
            onChange={(items) => patch({ items })}
          />
        </div>
      );
    }

    return null;
  }

  return (
    <div className="space-y-2 rounded-lg border border-dashed border-slate-300 bg-white p-4">
      <Label>ตั้งค่าขั้นสูง (JSON)</Label>
      <Textarea
        value={JSON.stringify(settings || {}, null, 2)}
        onChange={(e) => {
          try {
            const parsed = JSON.parse(e.target.value || "{}");
            if (parsed && typeof parsed === "object") onChange(parsed);
          } catch {
            // keep typing until valid JSON
          }
        }}
        className="min-h-[160px] font-mono text-xs"
      />
      <p className="text-xs text-slate-500">แก้ไข JSON ได้โดยตรงสำหรับประเภทส่วนนี้</p>
    </div>
  );
}

export function parseSettings(value: unknown): SettingsMap {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return value as SettingsMap;
}
