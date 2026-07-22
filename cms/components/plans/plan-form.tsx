"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Eye,
  FilePenLine,
  Loader2,
  Rocket,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import type { Plan, PlanGroup, PublishStatus } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MediaPicker } from "@/components/media/media-picker";
import { LucideIconPicker } from "@/components/plans/lucide-icon-picker";
import { DraggableItem, RepeatableSection } from "@/components/plans/repeatable";
import { planCategoryOptions, planGroupOptions } from "@/lib/plan-constants";
import { slugify } from "@/lib/slug";
import {
  type FaqItem,
  type HighlightItem,
  type PlanInfoItem,
  type StatItem,
  type SuitableItem,
  parseFaq,
  parseHighlights,
  parsePlanInfo,
  parseStats,
  parseSuitable,
  reorderById,
  serializeFaq,
  serializeHighlights,
  serializePlanInfo,
  serializeStats,
  serializeSuitable,
  uid,
} from "@/lib/plan-form-utils";

type FormMode = "create" | "edit";

type PlanFormState = {
  title: string;
  slug: string;
  excerpt: string;
  group: PlanGroup;
  categoryKey: string;
  tagLabel: string;
  tagColor: string;
  pageUrl: string;
  imageUrl: string;
  coverMediaId: string | null;
  consultType: string;
  overviewBody: string;
  stats: StatItem[];
  highlights: HighlightItem[];
  planInfo: PlanInfoItem[];
  suitable: SuitableItem[];
  faq: FaqItem[];
  status: PublishStatus;
  sortOrder: number;
  isVisible: boolean;
  metaTitle: string;
  metaDescription: string;
};

function emptyForm(): PlanFormState {
  return {
    title: "",
    slug: "",
    excerpt: "",
    group: "LIFE",
    categoryKey: "life",
    tagLabel: "",
    tagColor: "#0B2E59",
    pageUrl: "plan-new.html",
    imageUrl: "",
    coverMediaId: null,
    consultType: "",
    overviewBody: "",
    stats: [],
    highlights: [],
    planInfo: [],
    suitable: [],
    faq: [],
    status: "DRAFT",
    sortOrder: 0,
    isVisible: true,
    metaTitle: "",
    metaDescription: "",
  };
}

function fromPlan(plan: Plan): PlanFormState {
  return {
    title: plan.title,
    slug: plan.slug,
    excerpt: plan.excerpt || "",
    group: plan.group,
    categoryKey: plan.categoryKey,
    tagLabel: plan.tagLabel || "",
    tagColor: plan.tagColor || "#0B2E59",
    pageUrl: plan.pageUrl,
    imageUrl: plan.imageUrl || "",
    coverMediaId: plan.coverMediaId,
    consultType: plan.consultType || "",
    overviewBody: plan.overviewBody || "",
    stats: parseStats(plan.stats),
    highlights: parseHighlights(plan.highlights),
    planInfo: parsePlanInfo(plan.planInfo),
    suitable: parseSuitable(plan.suitable),
    faq: parseFaq(plan.faq),
    status: plan.status,
    sortOrder: plan.sortOrder,
    isVisible: plan.isVisible,
    metaTitle: plan.metaTitle || "",
    metaDescription: plan.metaDescription || "",
  };
}

function buildPreviewUrl(pageUrl: string) {
  const site =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "http://localhost/1504";
  const file = pageUrl.replace(/^\//, "");
  return `${site}/${file}`;
}

export function PlanForm({ mode, plan }: { mode: FormMode; plan?: Plan }) {
  const router = useRouter();
  const [form, setForm] = useState<PlanFormState>(plan ? fromPlan(plan) : emptyForm());
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [pageUrlTouched, setPageUrlTouched] = useState(mode === "edit");
  const [loading, setLoading] = useState<"draft" | "publish" | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [tab, setTab] = useState("general");

  const categories = useMemo(
    () => planCategoryOptions.filter((c) => c.group === form.group),
    [form.group]
  );

  function patch(data: Partial<PlanFormState>) {
    setForm((prev) => ({ ...prev, ...data }));
  }

  function buildPayload(status: PublishStatus) {
    return {
      title: form.title,
      slug: form.slug,
      excerpt: form.excerpt,
      group: form.group,
      categoryKey: form.categoryKey,
      tagLabel: form.tagLabel,
      tagColor: form.tagColor,
      pageUrl: form.pageUrl,
      imageUrl: form.imageUrl || null,
      coverMediaId: form.coverMediaId,
      consultType: form.consultType || null,
      overviewBody: form.overviewBody || null,
      stats: serializeStats(form.stats),
      highlights: serializeHighlights(form.highlights),
      planInfo: serializePlanInfo(form.planInfo),
      suitable: serializeSuitable(form.suitable),
      faq: serializeFaq(form.faq),
      status,
      sortOrder: form.sortOrder,
      isVisible: form.isVisible,
      metaTitle: form.metaTitle || null,
      metaDescription: form.metaDescription || null,
    };
  }

  async function save(status: PublishStatus, kind: "draft" | "publish") {
    if (!form.title.trim()) {
      toast.error("กรุณากรอกชื่อแผนประกัน");
      setTab("general");
      return;
    }
    if (!form.slug.trim() || !form.pageUrl.trim() || !form.categoryKey.trim()) {
      toast.error("กรุณาตรวจสอบการตั้งค่าขั้นสูงให้ครบ");
      setTab("advanced");
      return;
    }

    setLoading(kind);
    const res = await fetch(
      mode === "create" ? "/api/admin/plans" : `/api/admin/plans/${plan!.id}`,
      {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload(status)),
      }
    );
    const data = await res.json();
    setLoading(null);

    if (!res.ok) {
      toast.error(data.error || "บันทึกไม่สำเร็จ");
      return;
    }

    patch({ status });
    toast.success(kind === "publish" ? "บันทึกและเผยแพร่แล้ว" : "บันทึกฉบับร่างแล้ว");
    if (mode === "create") {
      router.push(`/plans/${data.id}`);
    }
    router.refresh();
  }

  async function onDelete() {
    if (!plan || !confirm(`ลบแผน "${plan.title}"?`)) return;
    setDeleting(true);
    const res = await fetch(`/api/admin/plans/${plan.id}`, { method: "DELETE" });
    setDeleting(false);
    if (!res.ok) {
      const data = await res.json();
      toast.error(data.error || "ลบไม่สำเร็จ");
      return;
    }
    toast.success("ลบแผนแล้ว");
    router.push("/plans");
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="general">ข้อมูลทั่วไป</TabsTrigger>
          <TabsTrigger value="content">เนื้อหาแผน</TabsTrigger>
          <TabsTrigger value="images">รูปภาพ</TabsTrigger>
          <TabsTrigger value="seo">SEO</TabsTrigger>
          <TabsTrigger value="advanced">ตั้งค่าขั้นสูง</TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">ข้อมูลทั่วไปของแผนประกัน</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2 md:col-span-2">
                <Label>ชื่อแผนประกัน</Label>
                <Input
                  value={form.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    const nextSlug = slugify(title);
                    patch({
                      title,
                      ...(!slugTouched ? { slug: nextSlug } : {}),
                      ...(!pageUrlTouched
                        ? { pageUrl: `plan-${nextSlug || "new"}.html` }
                        : {}),
                    });
                  }}
                  placeholder="เช่น ประกันสุขภาพและโรคร้ายแรง"
                  required
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label>คำอธิบายสั้น</Label>
                <Textarea
                  value={form.excerpt}
                  onChange={(e) => patch({ excerpt: e.target.value })}
                  placeholder="สรุปสั้นๆ ว่าแผนนี้คุ้มครองอะไร"
                />
              </div>
              <div className="space-y-2">
                <Label>กลุ่มประกัน</Label>
                <Select
                  value={form.group}
                  onChange={(e) => {
                    const group = e.target.value as PlanGroup;
                    const first = planCategoryOptions.find((c) => c.group === group);
                    patch({ group, categoryKey: first?.value || form.categoryKey });
                  }}
                >
                  {planGroupOptions.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <Label>หมวดหมู่ที่แสดงบนเว็บ</Label>
                <Select
                  value={form.categoryKey}
                  onChange={(e) => patch({ categoryKey: e.target.value })}
                >
                  {categories.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <Label>ข้อความบนป้าย</Label>
                <Input
                  value={form.tagLabel}
                  onChange={(e) => patch({ tagLabel: e.target.value })}
                  placeholder="เช่น สุขภาพ"
                />
              </div>
              <div className="space-y-2">
                <Label>สีป้าย</Label>
                <div className="flex gap-2">
                  <Input
                    type="color"
                    value={form.tagColor || "#0B2E59"}
                    onChange={(e) => patch({ tagColor: e.target.value })}
                    className="h-10 w-14 p-1"
                  />
                  <Input
                    value={form.tagColor}
                    onChange={(e) => patch({ tagColor: e.target.value })}
                    placeholder="#2980b9"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>ลำดับการแสดงผล</Label>
                <Input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => patch({ sortOrder: Number(e.target.value) })}
                />
              </div>
              <div className="flex items-end pb-2">
                <label className="flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.isVisible}
                    onChange={(e) => patch({ isVisible: e.target.checked })}
                  />
                  แสดงแผนนี้บนเว็บไซต์
                </label>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="content" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">ภาพรวมแผน</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={form.overviewBody}
                onChange={(e) => patch({ overviewBody: e.target.value })}
                className="min-h-[120px]"
                placeholder="รายละเอียดภาพรวมของแผนประกัน"
              />
            </CardContent>
          </Card>

          <RepeatableSection
            title="ตัวเลขเด่น"
            count={form.stats.length}
            addLabel="เพิ่มตัวเลข"
            onAdd={() =>
              patch({ stats: [...form.stats, { id: uid(), num: "", label: "" }] })
            }
          >
            {form.stats.map((item) => (
              <DraggableItem
                key={item.id}
                id={item.id}
                variant="inline"
                onMove={(a, b) => patch({ stats: reorderById(form.stats, a, b) })}
                onRemove={() =>
                  patch({ stats: form.stats.filter((s) => s.id !== item.id) })
                }
              >
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <Input
                    value={item.num}
                    onChange={(e) =>
                      patch({
                        stats: form.stats.map((s) =>
                          s.id === item.id ? { ...s, num: e.target.value } : s
                        ),
                      })
                    }
                    placeholder="ค่าที่แสดง เช่น 100 ล้าน"
                    aria-label="ค่าที่แสดง"
                  />
                  <Input
                    value={item.label}
                    onChange={(e) =>
                      patch({
                        stats: form.stats.map((s) =>
                          s.id === item.id ? { ...s, label: e.target.value } : s
                        ),
                      })
                    }
                    placeholder="คำอธิบาย เช่น ค่ารักษาสูงสุด"
                    aria-label="คำอธิบาย"
                  />
                </div>
              </DraggableItem>
            ))}
          </RepeatableSection>

          <RepeatableSection
            title="จุดเด่นของแผน"
            count={form.highlights.length}
            addLabel="เพิ่มจุดเด่น"
            onAdd={() =>
              patch({
                highlights: [
                  ...form.highlights,
                  { id: uid(), icon: "shield-check", title: "", body: "" },
                ],
              })
            }
          >
            {form.highlights.map((item) => (
              <DraggableItem
                key={item.id}
                id={item.id}
                variant="inline"
                onMove={(a, b) =>
                  patch({ highlights: reorderById(form.highlights, a, b) })
                }
                onRemove={() =>
                  patch({
                    highlights: form.highlights.filter((h) => h.id !== item.id),
                  })
                }
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <LucideIconPicker
                    compact
                    value={item.icon}
                    onChange={(icon) =>
                      patch({
                        highlights: form.highlights.map((h) =>
                          h.id === item.id ? { ...h, icon } : h
                        ),
                      })
                    }
                  />
                  <Input
                    className="sm:max-w-[220px]"
                    value={item.title}
                    onChange={(e) =>
                      patch({
                        highlights: form.highlights.map((h) =>
                          h.id === item.id ? { ...h, title: e.target.value } : h
                        ),
                      })
                    }
                    placeholder="หัวข้อ เช่น ครอบคลุม IPD/OPD"
                    aria-label="หัวข้อจุดเด่น"
                  />
                  <Input
                    className="min-w-0 flex-1"
                    value={item.body}
                    onChange={(e) =>
                      patch({
                        highlights: form.highlights.map((h) =>
                          h.id === item.id ? { ...h, body: e.target.value } : h
                        ),
                      })
                    }
                    placeholder="รายละเอียดสั้นๆ"
                    aria-label="รายละเอียดจุดเด่น"
                  />
                </div>
              </DraggableItem>
            ))}
          </RepeatableSection>

          <RepeatableSection
            title="ข้อมูลแผน"
            count={form.planInfo.length}
            addLabel="เพิ่มแถว"
            onAdd={() =>
              patch({
                planInfo: [...form.planInfo, { id: uid(), label: "", value: "" }],
              })
            }
          >
            {form.planInfo.map((item) => (
              <DraggableItem
                key={item.id}
                id={item.id}
                variant="inline"
                onMove={(a, b) =>
                  patch({ planInfo: reorderById(form.planInfo, a, b) })
                }
                onRemove={() =>
                  patch({
                    planInfo: form.planInfo.filter((row) => row.id !== item.id),
                  })
                }
              >
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <Input
                    value={item.label}
                    onChange={(e) =>
                      patch({
                        planInfo: form.planInfo.map((row) =>
                          row.id === item.id ? { ...row, label: e.target.value } : row
                        ),
                      })
                    }
                    placeholder="หัวข้อ เช่น ประเภท"
                    aria-label="หัวข้อ"
                  />
                  <Input
                    value={item.value}
                    onChange={(e) =>
                      patch({
                        planInfo: form.planInfo.map((row) =>
                          row.id === item.id ? { ...row, value: e.target.value } : row
                        ),
                      })
                    }
                    placeholder="รายละเอียด เช่น สัญญาเพิ่มเติมสุขภาพ"
                    aria-label="รายละเอียด"
                  />
                </div>
              </DraggableItem>
            ))}
          </RepeatableSection>

          <RepeatableSection
            title="เหมาะกับใคร"
            count={form.suitable.length}
            addLabel="เพิ่มกลุ่มเป้าหมาย"
            onAdd={() =>
              patch({ suitable: [...form.suitable, { id: uid(), text: "" }] })
            }
          >
            {form.suitable.map((item) => (
              <DraggableItem
                key={item.id}
                id={item.id}
                variant="inline"
                onMove={(a, b) =>
                  patch({ suitable: reorderById(form.suitable, a, b) })
                }
                onRemove={() =>
                  patch({
                    suitable: form.suitable.filter((s) => s.id !== item.id),
                  })
                }
              >
                <Input
                  value={item.text}
                  onChange={(e) =>
                    patch({
                      suitable: form.suitable.map((s) =>
                        s.id === item.id ? { ...s, text: e.target.value } : s
                      ),
                    })
                  }
                  placeholder="เช่น ผู้ที่ต้องการคุ้มครองค่ารักษาพยาบาลสูง"
                />
              </DraggableItem>
            ))}
          </RepeatableSection>

          <RepeatableSection
            title="คำถามที่พบบ่อย"
            count={form.faq.length}
            addLabel="เพิ่มคำถาม"
            onAdd={() =>
              patch({ faq: [...form.faq, { id: uid(), q: "", a: "" }] })
            }
          >
            {form.faq.map((item) => (
              <DraggableItem
                key={item.id}
                id={item.id}
                variant="inline"
                onMove={(a, b) => patch({ faq: reorderById(form.faq, a, b) })}
                onRemove={() =>
                  patch({ faq: form.faq.filter((f) => f.id !== item.id) })
                }
              >
                <div className="flex w-full flex-col gap-2">
                  <Input
                    value={item.q}
                    onChange={(e) =>
                      patch({
                        faq: form.faq.map((f) =>
                          f.id === item.id ? { ...f, q: e.target.value } : f
                        ),
                      })
                    }
                    placeholder="คำถาม เช่น แผนนี้ครอบคลุมโรคร้ายแรงหรือไม่?"
                    aria-label="คำถาม"
                  />
                  <Input
                    value={item.a}
                    onChange={(e) =>
                      patch({
                        faq: form.faq.map((f) =>
                          f.id === item.id ? { ...f, a: e.target.value } : f
                        ),
                      })
                    }
                    placeholder="คำตอบสั้นๆ ที่เข้าใจง่าย"
                    aria-label="คำตอบ"
                  />
                </div>
              </DraggableItem>
            ))}
          </RepeatableSection>
        </TabsContent>

        <TabsContent value="images">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">รูปภาพแผนประกัน</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>เลือกรูปจากคลังสื่อ</Label>
                <MediaPicker
                  value={form.coverMediaId}
                  previewUrl={form.imageUrl || null}
                  triggerLabel="เลือกภาพ"
                  onSelect={(media) =>
                    patch({
                      coverMediaId: media?.id || null,
                      imageUrl: media?.url || "",
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>หรือวางลิงก์รูปภาพ</Label>
                <Input
                  value={form.imageUrl}
                  onChange={(e) => patch({ imageUrl: e.target.value })}
                  placeholder="https://..."
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="seo">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">ข้อมูลสำหรับเครื่องมือค้นหา (SEO)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>หัวข้อในผลการค้นหา</Label>
                <Input
                  value={form.metaTitle}
                  onChange={(e) => patch({ metaTitle: e.target.value })}
                  placeholder="ถ้าไม่กรอก จะใช้ชื่อแผนประกัน"
                />
              </div>
              <div className="space-y-2">
                <Label>คำอธิบายในผลการค้นหา</Label>
                <Textarea
                  value={form.metaDescription}
                  onChange={(e) => patch({ metaDescription: e.target.value })}
                  placeholder="สรุปสั้นๆ สำหรับ Google / Facebook"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="advanced">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">ตั้งค่าขั้นสูง</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>รหัสลิงก์ (Slug)</Label>
                <Input
                  value={form.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    patch({ slug: e.target.value });
                  }}
                  placeholder="health"
                />
                <p className="text-xs text-slate-500">ใช้ระบุแผนในระบบ เช่น health</p>
              </div>
              <div className="space-y-2">
                <Label>ชื่อไฟล์หน้าเว็บ</Label>
                <Input
                  value={form.pageUrl}
                  onChange={(e) => {
                    setPageUrlTouched(true);
                    patch({ pageUrl: e.target.value });
                  }}
                  placeholder="plan-health.html"
                />
                <p className="text-xs text-slate-500">ต้องตรงกับไฟล์บนเว็บไซต์</p>
              </div>
              <div className="space-y-2">
                <Label>รหัสหมวดสำหรับกรองบนเว็บ</Label>
                <Select
                  value={form.categoryKey}
                  onChange={(e) => patch({ categoryKey: e.target.value })}
                >
                  {planCategoryOptions.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label} ({o.value})
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <Label>ประเภทสำหรับฟอร์มขอใบเสนอราคา</Label>
                <Input
                  value={form.consultType}
                  onChange={(e) => patch({ consultType: e.target.value })}
                  placeholder="health"
                />
                <p className="text-xs text-slate-500">
                  ใช้เปิดฟอร์มให้เลือกประเภทประกันอัตโนมัติ
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="sticky bottom-0 z-20 -mx-1 flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white/95 p-3 shadow-sm backdrop-blur">
        <Button
          type="button"
          variant="secondary"
          disabled={!!loading}
          onClick={() => save("DRAFT", "draft")}
        >
          {loading === "draft" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <FilePenLine className="h-4 w-4" />
          )}
          บันทึกฉบับร่าง
        </Button>
        <Button
          type="button"
          disabled={!!loading}
          onClick={() => save("PUBLISHED", "publish")}
        >
          {loading === "publish" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Rocket className="h-4 w-4" />
          )}
          บันทึกและเผยแพร่
        </Button>
        <Button type="button" variant="outline" asChild>
          <a href={buildPreviewUrl(form.pageUrl)} target="_blank" rel="noopener noreferrer">
            <Eye className="h-4 w-4" />
            ดูตัวอย่าง
          </a>
        </Button>
        {mode === "edit" && (
          <Button
            type="button"
            variant="danger"
            className="ml-auto"
            disabled={deleting || !!loading}
            onClick={onDelete}
          >
            {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
            ลบแผน
          </Button>
        )}
      </div>
    </div>
  );
}
