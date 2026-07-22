"use client";

import { Plus, Trash2 } from "lucide-react";
import type { SectionType } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MediaPicker } from "@/components/media/media-picker";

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
  return (
    <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-3">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-semibold">{title}</Label>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => onChange([...items, { ...blank }])}
        >
          <Plus className="h-4 w-4" />
          เพิ่ม
        </Button>
      </div>
      {items.length === 0 && (
        <p className="text-xs text-slate-500">ยังไม่มีรายการ</p>
      )}
      {items.map((item, index) => (
        <div key={index} className="space-y-2 rounded-md border border-slate-100 bg-slate-50 p-3">
          <div className="flex justify-end">
            <Button
              type="button"
              size="icon"
              variant="ghost"
              onClick={() => onChange(items.filter((_, i) => i !== index))}
            >
              <Trash2 className="h-4 w-4 text-red-600" />
            </Button>
          </div>
          {fields.map((field) =>
            field.multiline ? (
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
          {"features" in blank && (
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
      ))}
    </div>
  );
}

export function SectionSettingsEditor({ type, settings, onChange }: Props) {
  const patch = (partial: SettingsMap) => onChange({ ...settings, ...partial });

  if (type === "HERO") {
    const stats = asArray<SettingsMap>(settings.stats);
    const floatCards = asArray<SettingsMap>(settings.floatCards);
    const primary = asObj(settings.primaryCta);
    const secondary = asObj(settings.secondaryCta);
    return (
      <div className="space-y-4 rounded-lg border border-navy/20 bg-white p-4">
        <p className="text-sm font-semibold text-navy">ตั้งค่า Hero</p>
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
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>ชื่อตัวแทน</Label>
            <Input
              value={String(agent.name || "")}
              onChange={(e) => patch({ agent: { ...agent, name: e.target.value } })}
            />
          </div>
          <div className="space-y-2">
            <Label>เบอร์โทร</Label>
            <Input
              value={String(agent.phone || "")}
              onChange={(e) => patch({ agent: { ...agent, phone: e.target.value } })}
            />
          </div>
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
          title="การ์ดแผน"
          items={asArray<SettingsMap>(settings.items)}
          fields={[
            { key: "badge", label: "ป้าย" },
            { key: "title", label: "หัวข้อ" },
            { key: "body", label: "รายละเอียด", multiline: true },
            { key: "href", label: "ลิงก์" },
          ]}
          blank={{
            badge: "",
            title: "",
            body: "",
            href: "",
            imageUrl: "",
            features: [],
          }}
          onChange={(items) => patch({ items })}
        />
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
        <p className="text-sm font-semibold text-navy">ตั้งค่า CTA</p>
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
            <Label>LINE</Label>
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
        <div className="space-y-2">
          <Label>ข้อความปุ่มนัดหมาย</Label>
          <Input
            value={String(settings.consultLabel || "")}
            onChange={(e) => patch({ consultLabel: e.target.value })}
          />
        </div>
      </div>
    );
  }

  if (type === "CUSTOM") {
    return (
      <div className="space-y-4 rounded-lg border border-navy/20 bg-white p-4">
        <p className="text-sm font-semibold text-navy">ตั้งค่าเพิ่มเติม (บทความ teaser)</p>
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
          title="การ์ดบทความ"
          items={asArray<SettingsMap>(settings.cards)}
          fields={[
            { key: "title", label: "หัวข้อ" },
            { key: "body", label: "รายละเอียด", multiline: true },
            { key: "date", label: "วันที่" },
            { key: "href", label: "ลิงก์" },
          ]}
          blank={{ title: "", body: "", date: "", href: "articles.html", imageUrl: "" }}
          onChange={(cards) => patch({ cards })}
        />
      </div>
    );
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
