"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  FOOTER_AGENT_SETTING_KEY,
  FOOTER_SOCIAL_ICON_OPTIONS,
  createBlankFooterSocial,
  type FooterAgentContact,
  type FooterSocialIcon,
  type FooterSocialItem,
} from "@/lib/footer-contact";

type Props = {
  initial: FooterAgentContact;
  iframeRef: React.RefObject<HTMLIFrameElement | null>;
  iframeReady?: number;
  onSaved?: () => void;
};

export function FooterContactForm({
  initial,
  iframeRef,
  iframeReady = 0,
  onSaved,
}: Props) {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const formRef = useRef(form);
  formRef.current = form;

  useEffect(() => {
    setForm(initial);
  }, [initial]);

  useEffect(() => {
    const win = iframeRef.current?.contentWindow;
    if (!win || !iframeReady) return;

    function pushPreview() {
      win!.postMessage(
        { type: "CMS_PREVIEW_FOOTER_CONTACT", agent: formRef.current },
        "*"
      );
    }

    pushPreview();
    const t1 = window.setTimeout(pushPreview, 250);
    const t2 = window.setTimeout(pushPreview, 800);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [form, iframeRef, iframeReady]);

  function patch(partial: Partial<FooterAgentContact>) {
    setForm((prev) => ({ ...prev, ...partial }));
  }

  function patchSocial(id: string, partial: Partial<FooterSocialItem>) {
    setForm((prev) => ({
      ...prev,
      socials: prev.socials.map((item) =>
        item.id === id ? { ...item, ...partial } : item
      ),
    }));
  }

  function addSocial() {
    setForm((prev) => ({
      ...prev,
      socials: [...prev.socials, createBlankFooterSocial("facebook")],
    }));
  }

  function removeSocial(id: string) {
    setForm((prev) => ({
      ...prev,
      socials: prev.socials.filter((item) => item.id !== id),
    }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const socials = form.socials
      .map((item) => ({
        id: item.id,
        icon: item.icon,
        url: item.url.trim(),
      }))
      .filter((item) => item.url);

    const payload: FooterAgentContact = {
      title: form.title.trim() || "ติดต่อตัวแทน",
      name: form.name.trim(),
      role: form.role.trim(),
      company: form.company.trim(),
      phone: form.phone.trim(),
      license: form.license.trim(),
      socials,
    };

    const line = socials.find((s) => s.icon === "line")?.url || "";
    const facebook = socials.find((s) => s.icon === "facebook")?.url || "";
    const email = socials.find((s) => s.icon === "email")?.url || "";

    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: [
          { key: FOOTER_AGENT_SETTING_KEY, value: payload },
          ...(line ? [{ key: "line_url", value: line }] : []),
          ...(facebook ? [{ key: "facebook_url", value: facebook }] : []),
        ],
      }),
    });

    if (payload.phone) {
      await upsertContact("phone", "โทรศัพท์", payload.phone);
    }
    if (email) {
      await upsertContact("email", "อีเมล", email);
    }
    if (line) {
      await upsertContact("line", "LINE OA", line);
    }

    setSaving(false);
    if (!res.ok) {
      toast.error("บันทึกไม่สำเร็จ");
      return;
    }
    setForm(payload);
    toast.success("บันทึกข้อมูลติดต่อตัวแทนแล้ว");
    router.refresh();
    onSaved?.();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label>หัวข้อคอลัมน์</Label>
        <Input
          value={form.title}
          onChange={(e) => patch({ title: e.target.value })}
        />
      </div>
      <div className="space-y-2">
        <Label>ชื่อ</Label>
        <Input
          value={form.name}
          onChange={(e) => patch({ name: e.target.value })}
        />
      </div>
      <div className="space-y-2">
        <Label>ตำแหน่ง</Label>
        <Input
          value={form.role}
          onChange={(e) => patch({ role: e.target.value })}
        />
      </div>
      <div className="space-y-2">
        <Label>บริษัท</Label>
        <Input
          value={form.company}
          onChange={(e) => patch({ company: e.target.value })}
        />
      </div>
      <div className="space-y-2">
        <Label>โทร</Label>
        <Input
          value={form.phone}
          onChange={(e) => patch({ phone: e.target.value })}
        />
      </div>
      <div className="space-y-2">
        <Label>ใบอนุญาต</Label>
        <Input
          value={form.license}
          onChange={(e) => patch({ license: e.target.value })}
        />
      </div>

      <div className="space-y-3 border-t border-slate-100 pt-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-medium text-slate-900">
            ไอคอนโซเชียล
            <span className="ml-1.5 font-normal text-slate-400">
              ({form.socials.length})
            </span>
          </p>
          <Button type="button" size="sm" variant="outline" onClick={addSocial}>
            <Plus className="h-3.5 w-3.5" />
            เพิ่ม
          </Button>
        </div>

        {form.socials.length === 0 ? (
          <p className="rounded-md border border-dashed border-slate-200 bg-slate-50 px-3 py-4 text-center text-xs text-slate-500">
            ยังไม่มีไอคอน — กด &quot;เพิ่ม&quot; เพื่อสร้าง
          </p>
        ) : (
          form.socials.map((item, index) => (
            <div
              key={item.id}
              className="space-y-2 rounded-lg border border-slate-200 bg-slate-50/60 p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-slate-500">
                  ไอคอน #{index + 1}
                </p>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="h-8 text-red-600 hover:bg-red-50 hover:text-red-700"
                  onClick={() => removeSocial(item.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  ลบ
                </Button>
              </div>
              <div className="space-y-2">
                <Label>เลือกไอคอน</Label>
                <Select
                  value={item.icon}
                  onChange={(e) =>
                    patchSocial(item.id, {
                      icon: e.target.value as FooterSocialIcon,
                    })
                  }
                >
                  {FOOTER_SOCIAL_ICON_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <Label>ลิงก์</Label>
                <Input
                  value={item.url}
                  onChange={(e) => patchSocial(item.id, { url: e.target.value })}
                  placeholder={
                    item.icon === "email"
                      ? "name@example.com"
                      : item.icon === "phone"
                        ? "088-150-9596"
                        : "https://..."
                  }
                />
              </div>
            </div>
          ))
        )}
      </div>

      <Button type="submit" className="w-full" disabled={saving}>
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        บันทึกข้อมูลติดต่อ
      </Button>
    </form>
  );
}

async function upsertContact(key: string, label: string, value: string) {
  const listRes = await fetch("/api/admin/contacts");
  if (!listRes.ok) return;
  const list = (await listRes.json()) as Array<{ id: string; key: string }>;
  const existing = list.find((c) => c.key === key);
  if (existing) {
    await fetch(`/api/admin/contacts/${existing.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, label, value, isPublic: true }),
    });
    return;
  }
  await fetch("/api/admin/contacts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ key, label, value, isPublic: true }),
  });
}
