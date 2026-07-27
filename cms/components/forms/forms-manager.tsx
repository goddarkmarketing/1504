"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DEFAULT_FORMS,
  FORM_META,
  type FormKind,
  type FormOption,
  type LeadFormConfig,
} from "@/lib/forms";

type Props = {
  initialForms: Record<FormKind, LeadFormConfig>;
};

const KINDS: FormKind[] = ["consult", "contact", "quote"];

export function FormsManager({ initialForms }: Props) {
  const router = useRouter();
  const [forms, setForms] = useState(initialForms);
  const [active, setActive] = useState<FormKind>("consult");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForms(initialForms);
  }, [initialForms]);

  function patchForm(kind: FormKind, patch: Partial<LeadFormConfig>) {
    setForms((prev) => ({
      ...prev,
      [kind]: { ...prev[kind], ...patch },
    }));
  }

  function patchField(
    kind: FormKind,
    name: string,
    patch: Partial<LeadFormConfig["fields"][number]>
  ) {
    setForms((prev) => ({
      ...prev,
      [kind]: {
        ...prev[kind],
        fields: prev[kind].fields.map((f) =>
          f.name === name ? { ...f, ...patch } : f
        ),
      },
    }));
  }

  function patchOptionList(
    kind: FormKind,
    key: "insuranceOptions" | "planOptions",
    list: FormOption[]
  ) {
    setForms((prev) => ({
      ...prev,
      [kind]: { ...prev[kind], [key]: list },
    }));
  }

  async function save(kind: FormKind) {
    setSaving(true);
    const res = await fetch("/api/admin/forms", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, ...forms[kind] }),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      toast.error(data.error || "บันทึกฟอร์มไม่สำเร็จ");
      return;
    }
    const saved = (await res.json()) as LeadFormConfig;
    setForms((prev) => ({ ...prev, [kind]: saved }));
    toast.success("บันทึกฟอร์มแล้ว");
    router.refresh();
  }

  function resetDefaults(kind: FormKind) {
    setForms((prev) => ({
      ...prev,
      [kind]: {
        ...DEFAULT_FORMS[kind],
        fields: DEFAULT_FORMS[kind].fields.map((f) => ({ ...f })),
        insuranceOptions: DEFAULT_FORMS[kind].insuranceOptions.map((o) => ({
          ...o,
        })),
        planOptions: DEFAULT_FORMS[kind].planOptions?.map((o) => ({ ...o })),
      },
    }));
  }

  return (
    <Tabs value={active} onValueChange={(v) => setActive(v as FormKind)}>
      <TabsList className="mb-4">
        {KINDS.map((kind) => (
          <TabsTrigger key={kind} value={kind} className="flex-1 sm:flex-none">
            {FORM_META[kind].title}
          </TabsTrigger>
        ))}
      </TabsList>

      {KINDS.map((kind) => {
        const form = forms[kind];
        const meta = FORM_META[kind];
        return (
          <TabsContent key={kind} value={kind} className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{meta.title}</CardTitle>
                <p className="text-sm text-slate-500">{meta.description}</p>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>หัวข้อฟอร์ม</Label>
                    <Input
                      value={form.title}
                      onChange={(e) =>
                        patchForm(kind, { title: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>ข้อความปุ่มส่ง</Label>
                    <Input
                      value={form.submitLabel}
                      onChange={(e) =>
                        patchForm(kind, { submitLabel: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label>คำอธิบายสั้น (ถ้ามี)</Label>
                    <Input
                      value={form.subtitle || ""}
                      onChange={(e) =>
                        patchForm(kind, { subtitle: e.target.value })
                      }
                      placeholder="เช่น เลือกแผนที่สนใจ แล้วกรอกข้อมูลด้านล่าง"
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label>ข้อความหลังส่งสำเร็จ</Label>
                    <Textarea
                      value={form.successMessage}
                      onChange={(e) =>
                        patchForm(kind, { successMessage: e.target.value })
                      }
                      className="min-h-[5rem]"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <p className="text-sm font-medium text-slate-900">ช่องกรอกข้อมูล</p>
                  <div className="space-y-3">
                    {form.fields.map((field) => (
                      <div
                        key={field.name}
                        className="grid gap-3 rounded-lg border border-slate-200 bg-slate-50/60 p-3 md:grid-cols-[1fr_1fr_auto]"
                      >
                        <div className="space-y-1.5">
                          <Label className="text-xs text-slate-500">
                            ป้ายกำกับ ({field.name})
                          </Label>
                          <Input
                            value={field.label}
                            onChange={(e) =>
                              patchField(kind, field.name, {
                                label: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs text-slate-500">
                            Placeholder
                          </Label>
                          <Input
                            value={field.placeholder || ""}
                            onChange={(e) =>
                              patchField(kind, field.name, {
                                placeholder: e.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="flex items-end gap-3 pb-1">
                          <label className="flex items-center gap-2 text-sm text-slate-700">
                            <input
                              type="checkbox"
                              checked={!!field.required}
                              onChange={(e) =>
                                patchField(kind, field.name, {
                                  required: e.target.checked,
                                })
                              }
                            />
                            จำเป็น
                          </label>
                          <label className="flex items-center gap-2 text-sm text-slate-700">
                            <input
                              type="checkbox"
                              checked={field.enabled !== false}
                              onChange={(e) =>
                                patchField(kind, field.name, {
                                  enabled: e.target.checked,
                                })
                              }
                            />
                            แสดง
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {kind !== "quote" && (
                  <OptionsEditor
                    title="ตัวเลือกประเภทประกัน"
                    options={form.insuranceOptions}
                    onChange={(list) =>
                      patchOptionList(kind, "insuranceOptions", list)
                    }
                  />
                )}

                {kind === "quote" && (
                  <>
                    <div className="space-y-2">
                      <Label>หัวข้อเลือกแผนประกัน</Label>
                      <Input
                        value={form.plansLabel || ""}
                        onChange={(e) =>
                          patchForm(kind, { plansLabel: e.target.value })
                        }
                      />
                    </div>
                    <OptionsEditor
                      title="ตัวเลือกแผนประกัน (checkbox)"
                      options={form.planOptions || []}
                      showIcon
                      onChange={(list) =>
                        patchOptionList(kind, "planOptions", list)
                      }
                    />
                  </>
                )}

                <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => resetDefaults(kind)}
                    disabled={saving}
                  >
                    คืนค่าเริ่มต้น
                  </Button>
                  <Button
                    type="button"
                    onClick={() => save(kind)}
                    disabled={saving}
                  >
                    {saving && active === kind ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : null}
                    บันทึกฟอร์มนี้
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        );
      })}
    </Tabs>
  );
}

function OptionsEditor({
  title,
  options,
  onChange,
  showIcon,
}: {
  title: string;
  options: FormOption[];
  onChange: (list: FormOption[]) => void;
  showIcon?: boolean;
}) {
  function update(index: number, patch: Partial<FormOption>) {
    onChange(options.map((o, i) => (i === index ? { ...o, ...patch } : o)));
  }

  function remove(index: number) {
    onChange(options.filter((_, i) => i !== index));
  }

  function add() {
    const n = options.length + 1;
    onChange([
      ...options,
      { value: `option-${n}`, label: `ตัวเลือก ${n}`, icon: showIcon ? "shield" : undefined },
    ]);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-900">{title}</p>
        <Button type="button" variant="outline" size="sm" onClick={add}>
          <Plus className="h-4 w-4" />
          เพิ่มตัวเลือก
        </Button>
      </div>
      <div className="space-y-2">
        {options.map((opt, index) => (
          <div
            key={`${opt.value}-${index}`}
            className="grid gap-2 rounded-lg border border-slate-200 p-3 md:grid-cols-[1fr_1.4fr_auto_auto]"
          >
            <Input
              value={opt.value}
              onChange={(e) => update(index, { value: e.target.value })}
              placeholder="value"
            />
            <Input
              value={opt.label}
              onChange={(e) => update(index, { label: e.target.value })}
              placeholder="ชื่อที่แสดง"
            />
            {showIcon ? (
              <Input
                value={opt.icon || ""}
                onChange={(e) => update(index, { icon: e.target.value })}
                placeholder="icon"
              />
            ) : (
              <span />
            )}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => remove(index)}
              aria-label="ลบ"
            >
              <Trash2 className="h-4 w-4 text-rose-500" />
            </Button>
          </div>
        ))}
        {!options.length && (
          <p className="text-sm text-slate-500">ยังไม่มีตัวเลือก — กดเพิ่มตัวเลือก</p>
        )}
      </div>
    </div>
  );
}
