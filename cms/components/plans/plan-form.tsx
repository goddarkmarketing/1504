"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { useRouter } from "next/navigation";
import {
  Eye,
  FilePenLine,
  Loader2,
  Rocket,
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
import { buildSitePlanUrl } from "@/lib/entity-preview";
import {
  type FaqItem,
  type HighlightItem,
  type PlanCta,
  type PlanInfoItem,
  type StatItem,
  type SuitableItem,
  parseCta,
  parseFaqOrDefault,
  parseHighlightsOrDefault,
  parsePlanInfoOrDefault,
  parseStatsOrDefault,
  parseSuitableOrDefault,
  reorderById,
  serializeCta,
  serializeFaq,
  serializeHighlights,
  serializePlanInfo,
  serializeStats,
  serializeSuitable,
  uid,
  defaultPlanFaq,
  defaultPlanHighlights,
  defaultPlanInfo,
  defaultPlanStats,
  defaultPlanSuitable,
} from "@/lib/plan-form-utils";
import {
  parsePlanSectionNav,
  type PlanSectionNav,
} from "@/lib/plan-section-nav";
import { PlanSectionNavEditor } from "@/components/plans/plan-section-nav-editor";

export type PlanCategoryOption = {
  value: string;
  label: string;
  group: PlanGroup;
};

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
  sectionNav: PlanSectionNav;
  stats: StatItem[];
  highlights: HighlightItem[];
  planInfo: PlanInfoItem[];
  suitable: SuitableItem[];
  faq: FaqItem[];
  cta: PlanCta;
  status: PublishStatus;
  sortOrder: number;
  isVisible: boolean;
  isPinned: boolean;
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
    pageUrl: "plan-detail.html",
    imageUrl: "",
    coverMediaId: null,
    consultType: "",
    overviewBody: "",
    sectionNav: parsePlanSectionNav(null),
    stats: defaultPlanStats(),
    highlights: defaultPlanHighlights(),
    planInfo: defaultPlanInfo(),
    suitable: defaultPlanSuitable(),
    faq: defaultPlanFaq(),
    cta: parseCta(null),
    status: "DRAFT",
    sortOrder: 0,
    isVisible: true,
    isPinned: false,
    metaTitle: "",
    metaDescription: "",
  };
}

function fromPlan(plan: Plan): PlanFormState {
  const planCta = (plan as Plan & { cta?: unknown }).cta;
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
    sectionNav: parsePlanSectionNav(
      (plan as Plan & { sectionNav?: unknown }).sectionNav
    ),
    stats: parseStatsOrDefault(plan.stats),
    highlights: parseHighlightsOrDefault(plan.highlights),
    planInfo: parsePlanInfoOrDefault(plan.planInfo),
    suitable: parseSuitableOrDefault(plan.suitable),
    faq: parseFaqOrDefault(plan.faq),
    cta: parseCta(planCta),
    status: plan.status,
    sortOrder: plan.sortOrder,
    isVisible: plan.isVisible,
    isPinned: Boolean(plan.isPinned),
    metaTitle: plan.metaTitle || "",
    metaDescription: plan.metaDescription || "",
  };
}

export function PlanForm({
  mode,
  plan,
  onSaved,
  compact,
  focusPart,
  iframeRef,
  refreshToken = 0,
  iframeReady = 0,
  categoryOptions,
  liveContentBlocks,
}: {
  mode: FormMode;
  plan?: Plan;
  /** Called after a successful save (edit mode) — e.g. refresh iframe preview */
  onSaved?: () => void;
  /** Dense layout for the visual preview drawer */
  compact?: boolean;
  /** When set (visual editor), show only this part's fields */
  focusPart?: string | null;
  /** Iframe for live draft preview in visual editor */
  iframeRef?: RefObject<HTMLIFrameElement | null>;
  /** Bumps when iframe reloads so live preview re-applies */
  refreshToken?: number;
  /** Bumps when iframe finishes loading */
  iframeReady?: number;
  /** PLAN categories from DB (falls back to static catalog) */
  categoryOptions?: PlanCategoryOption[];
  /** Freeform content blocks for live preview (from plan.contentBlocks) */
  liveContentBlocks?: unknown;
}) {
  const router = useRouter();
  const [form, setForm] = useState<PlanFormState>(plan ? fromPlan(plan) : emptyForm());
  const formRef = useRef(form);
  formRef.current = form;
  const allCategories =
    categoryOptions && categoryOptions.length > 0
      ? categoryOptions
      : planCategoryOptions;
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [pageUrlTouched, setPageUrlTouched] = useState(mode === "edit");
  const [loading, setLoading] = useState<"draft" | "publish" | null>(null);
  const [tab, setTab] = useState(() => {
    if (focusPart === "overview") return "general";
    if (focusPart === "images") return "images";
    if (focusPart === "seo") return "seo";
    if (focusPart === "advanced") return "advanced";
    if (focusPart === "cta") return "cta";
    if (focusPart) return "content";
    return "general";
  });

  useEffect(() => {
    if (!focusPart) return;
    if (focusPart === "overview") setTab("general");
    else if (focusPart === "images") setTab("images");
    else if (focusPart === "seo") setTab("seo");
    else if (focusPart === "advanced") setTab("advanced");
    else if (focusPart === "cta") setTab("cta");
    else setTab("content");
  }, [focusPart]);

  /** Push draft form into the preview iframe immediately (before save) */
  useEffect(() => {
    if (!compact || !iframeRef) return;
    const timer = window.setTimeout(() => {
      const win = iframeRef.current?.contentWindow;
      if (!win) return;
      const state = formRef.current;
      win.postMessage(
        {
          type: "CMS_PREVIEW_PLAN",
          plan: {
            title: state.title,
            excerpt: state.excerpt,
            tagLabel: state.tagLabel,
            tagColor: state.tagColor,
            imageUrl: state.imageUrl || null,
            consultType: state.consultType || null,
            metaTitle: state.metaTitle || null,
            metaDescription: state.metaDescription || null,
            // Keep empty rows so "+ เพิ่ม" shows a new card right away
            stats: state.stats.map(({ num, label }) => ({ num, label })),
            highlights: state.highlights.map(({ icon, title, body }) => ({
              icon,
              title,
              body,
            })),
            planInfo: state.planInfo.map(({ label, value }) => ({ label, value })),
            suitable: state.suitable.map(({ title, body }) => ({ title, body })),
            faq: state.faq.map(({ q, a }) => ({ q, a })),
            cta: serializeCta(state.cta),
            sectionNav: state.sectionNav,
            // Always send array so preview can render inserted TextEditor blocks
            contentBlocks:
              liveContentBlocks !== undefined
                ? liveContentBlocks
                : plan?.contentBlocks ?? [],
          },
        },
        "*"
      );
    }, 60);
    return () => window.clearTimeout(timer);
  }, [
    form,
    compact,
    iframeRef,
    refreshToken,
    iframeReady,
    liveContentBlocks,
    plan?.contentBlocks,
  ]);

  const show = (part: string) => !focusPart || focusPart === part;
  const focused = Boolean(compact && focusPart);

  const categories = useMemo(
    () => allCategories.filter((c) => c.group === form.group),
    [allCategories, form.group]
  );

  function patch(data: Partial<PlanFormState>) {
    setForm((prev) => ({ ...prev, ...data }));
  }

  /** Functional update so add/edit/reorder never wipe items via stale closures */
  function patchList<K extends "stats" | "highlights" | "planInfo" | "suitable" | "faq">(
    key: K,
    updater: (list: PlanFormState[K]) => PlanFormState[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: updater(prev[key]) }));
  }

  function buildPayload(status: PublishStatus, state: PlanFormState = formRef.current) {
    return {
      title: state.title,
      slug: state.slug,
      excerpt: state.excerpt,
      group: state.group,
      categoryKey: state.categoryKey,
      tagLabel: state.tagLabel,
      tagColor: state.tagColor,
      pageUrl: state.pageUrl,
      imageUrl: state.imageUrl || null,
      coverMediaId: state.coverMediaId,
      consultType: state.consultType || null,
      overviewBody: state.overviewBody || null,
      sectionNav: state.sectionNav,
      contentBlocks:
        liveContentBlocks !== undefined
          ? liveContentBlocks
          : plan?.contentBlocks ?? [],
      stats: serializeStats(state.stats),
      highlights: serializeHighlights(state.highlights),
      planInfo: serializePlanInfo(state.planInfo),
      suitable: serializeSuitable(state.suitable),
      faq: serializeFaq(state.faq),
      cta: serializeCta(state.cta),
      status,
      sortOrder: state.sortOrder,
      isVisible: state.isVisible,
      isPinned: state.isPinned,
      pinnedAt: state.isPinned ? new Date().toISOString() : null,
      metaTitle: state.metaTitle || null,
      metaDescription: state.metaDescription || null,
    };
  }

  async function save(status: PublishStatus, kind: "draft" | "publish") {
    const current = formRef.current;
    if (!current.title.trim()) {
      toast.error("กรุณากรอกชื่อแผนประกัน");
      setTab("general");
      return;
    }
    if (!current.slug.trim() || !current.pageUrl.trim() || !current.categoryKey.trim()) {
      toast.error("กรุณาตรวจสอบการตั้งค่าขั้นสูงให้ครบ");
      setTab("advanced");
      return;
    }

    setLoading(kind);
    try {
      const res = await fetch(
        mode === "create" ? "/api/admin/plans" : `/api/admin/plans/${plan!.id}`,
        {
          method: mode === "create" ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(buildPayload(status, current)),
        }
      );
      const raw = await res.text();
      let data: { error?: string; id?: string } = {};
      if (raw) {
        try {
          data = JSON.parse(raw);
        } catch {
          toast.error(res.ok ? "บันทึกแล้ว แต่ตอบกลับไม่ถูกต้อง" : "บันทึกไม่สำเร็จ");
          return;
        }
      }

      if (!res.ok) {
        toast.error(data.error || "บันทึกไม่สำเร็จ");
        return;
      }

      patch({ status });
      toast.success(kind === "publish" ? "บันทึกและเผยแพร่แล้ว" : "บันทึกฉบับร่างแล้ว");
      if (mode === "create") {
        router.push(`/plans/${data.id}`);
      } else {
        onSaved?.();
      }
      router.refresh();
    } catch {
      toast.error("เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ");
    } finally {
      setLoading(null);
    }
  }

  const gridClass = compact ? "grid gap-4" : "grid gap-4 md:grid-cols-2";

  return (
    <div className="space-y-4">
      <Tabs value={tab} onValueChange={setTab}>
        {!focused && (
          <TabsList className={compact ? "h-auto flex-wrap gap-1" : undefined}>
            <TabsTrigger value="general">ข้อมูลทั่วไป</TabsTrigger>
            <TabsTrigger value="content">เนื้อหาแผน</TabsTrigger>
            <TabsTrigger value="cta">สนใจแผนนี้</TabsTrigger>
            <TabsTrigger value="images">รูปภาพ</TabsTrigger>
            <TabsTrigger value="seo">SEO</TabsTrigger>
            <TabsTrigger value="advanced">ตั้งค่าขั้นสูง</TabsTrigger>
          </TabsList>
        )}

        {(show("overview") || !focused) && (
          <TabsContent value="general">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">ข้อมูลทั่วไปของแผนประกัน</CardTitle>
              </CardHeader>
              <CardContent className={gridClass}>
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
                          ? { pageUrl: "plan-detail.html" }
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
                      const first = allCategories.find((c) => c.group === group);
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
                <div className="sm:col-span-2">
                  <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
                    <input
                      type="checkbox"
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-navy focus:ring-navy/30"
                      checked={form.isPinned}
                      onChange={(e) => patch({ isPinned: e.target.checked })}
                    />
                    <span>
                      <span className="block text-sm font-medium text-slate-900">
                        ปักหมุดให้อยู่ต้นรายการ
                      </span>
                      <span className="block text-[11px] text-slate-500">
                        แผนที่ปักหมุดจะแสดงก่อนบนหน้าบริการและหน้าแรก
                      </span>
                    </span>
                  </label>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {(show("sectionNav") ||
          show("stats") ||
          show("highlights") ||
          show("planInfo") ||
          show("suitable") ||
          show("faq") ||
          !focused) && (
        <TabsContent value="content" className="space-y-4">
          {(show("sectionNav") || !focused) && (
            <PlanSectionNavEditor
              value={form.sectionNav}
              onChange={(sectionNav) => patch({ sectionNav })}
            />
          )}
          {(show("stats") || !focused) && (
          <RepeatableSection
            title="ตัวเลขเด่น"
            count={form.stats.length}
            addLabel="เพิ่มตัวเลข"
            onAdd={() =>
              patchList("stats", (stats) => [
                ...stats,
                { id: uid(), num: "", label: "" },
              ])
            }
          >
            {form.stats.map((item) => (
              <DraggableItem
                key={item.id}
                id={item.id}
                variant="inline"
                onMove={(a, b) =>
                  patchList("stats", (stats) => reorderById(stats, a, b))
                }
                onRemove={() =>
                  patchList("stats", (stats) => stats.filter((s) => s.id !== item.id))
                }
              >
                <div className="grid grid-cols-1 gap-2">
                  <Input
                    value={item.num}
                    onChange={(e) => {
                      const value = e.target.value;
                      patchList("stats", (stats) =>
                        stats.map((s) => (s.id === item.id ? { ...s, num: value } : s))
                      );
                    }}
                    placeholder="ค่าที่แสดง เช่น 100 ล้าน"
                    aria-label="ค่าที่แสดง"
                  />
                  <Input
                    value={item.label}
                    onChange={(e) => {
                      const value = e.target.value;
                      patchList("stats", (stats) =>
                        stats.map((s) =>
                          s.id === item.id ? { ...s, label: value } : s
                        )
                      );
                    }}
                    placeholder="คำอธิบาย เช่น ค่ารักษาสูงสุด"
                    aria-label="คำอธิบาย"
                  />
                </div>
              </DraggableItem>
            ))}
          </RepeatableSection>
          )}

          {(show("highlights") || !focused) && (
          <RepeatableSection
            title="จุดเด่นของแผน"
            count={form.highlights.length}
            addLabel="เพิ่มจุดเด่น"
            onAdd={() =>
              patchList("highlights", (highlights) => [
                ...highlights,
                { id: uid(), icon: "shield-check", title: "", body: "" },
              ])
            }
          >
            {form.highlights.map((item) => (
              <DraggableItem
                key={item.id}
                id={item.id}
                variant="inline"
                onMove={(a, b) =>
                  patchList("highlights", (list) => reorderById(list, a, b))
                }
                onRemove={() =>
                  patchList("highlights", (list) =>
                    list.filter((h) => h.id !== item.id)
                  )
                }
              >
                <div className="flex flex-col gap-2">
                  <LucideIconPicker
                    compact
                    value={item.icon}
                    onChange={(icon) =>
                      patchList("highlights", (list) =>
                        list.map((h) => (h.id === item.id ? { ...h, icon } : h))
                      )
                    }
                  />
                  <Input
                    value={item.title}
                    onChange={(e) => {
                      const value = e.target.value;
                      patchList("highlights", (list) =>
                        list.map((h) =>
                          h.id === item.id ? { ...h, title: value } : h
                        )
                      );
                    }}
                    placeholder="หัวข้อ เช่น ครอบคลุม IPD/OPD"
                    aria-label="หัวข้อจุดเด่น"
                  />
                  <Input
                    value={item.body}
                    onChange={(e) => {
                      const value = e.target.value;
                      patchList("highlights", (list) =>
                        list.map((h) =>
                          h.id === item.id ? { ...h, body: value } : h
                        )
                      );
                    }}
                    placeholder="รายละเอียดสั้นๆ"
                    aria-label="รายละเอียดจุดเด่น"
                  />
                </div>
              </DraggableItem>
            ))}
          </RepeatableSection>
          )}

          {(show("planInfo") || !focused) && (
          <RepeatableSection
            title="ข้อมูลแผน"
            count={form.planInfo.length}
            addLabel="เพิ่มแถว"
            onAdd={() =>
              patchList("planInfo", (list) => [
                ...list,
                { id: uid(), label: "", value: "" },
              ])
            }
          >
            {form.planInfo.map((item) => (
              <DraggableItem
                key={item.id}
                id={item.id}
                variant="inline"
                onMove={(a, b) =>
                  patchList("planInfo", (list) => reorderById(list, a, b))
                }
                onRemove={() =>
                  patchList("planInfo", (list) =>
                    list.filter((row) => row.id !== item.id)
                  )
                }
              >
                <div className="grid grid-cols-1 gap-2">
                  <Input
                    value={item.label}
                    onChange={(e) => {
                      const value = e.target.value;
                      patchList("planInfo", (list) =>
                        list.map((row) =>
                          row.id === item.id ? { ...row, label: value } : row
                        )
                      );
                    }}
                    placeholder="หัวข้อ เช่น ประเภท"
                    aria-label="หัวข้อ"
                  />
                  <Input
                    value={item.value}
                    onChange={(e) => {
                      const value = e.target.value;
                      patchList("planInfo", (list) =>
                        list.map((row) =>
                          row.id === item.id ? { ...row, value: value } : row
                        )
                      );
                    }}
                    placeholder="รายละเอียด เช่น สัญญาเพิ่มเติมสุขภาพ"
                    aria-label="รายละเอียด"
                  />
                </div>
              </DraggableItem>
            ))}
          </RepeatableSection>
          )}

          {(show("suitable") || !focused) && (
          <RepeatableSection
            title="เหมาะกับใคร"
            count={form.suitable.length}
            addLabel="เพิ่มกลุ่มเป้าหมาย"
            onAdd={() =>
              patchList("suitable", (list) => [
                ...list,
                { id: uid(), title: "", body: "" },
              ])
            }
          >
            {form.suitable.map((item) => (
              <DraggableItem
                key={item.id}
                id={item.id}
                variant="inline"
                onMove={(a, b) =>
                  patchList("suitable", (list) => reorderById(list, a, b))
                }
                onRemove={() =>
                  patchList("suitable", (list) =>
                    list.filter((s) => s.id !== item.id)
                  )
                }
              >
                <div className="flex w-full flex-col gap-2">
                  <Input
                    value={item.title}
                    onChange={(e) => {
                      const value = e.target.value;
                      patchList("suitable", (list) =>
                        list.map((s) =>
                          s.id === item.id ? { ...s, title: value } : s
                        )
                      );
                    }}
                    placeholder="หัวข้อ เช่น คู่รักที่วางแผนมีครอบครัว"
                    aria-label="หัวข้อ"
                  />
                  <Input
                    value={item.body}
                    onChange={(e) => {
                      const value = e.target.value;
                      patchList("suitable", (list) =>
                        list.map((s) =>
                          s.id === item.id ? { ...s, body: value } : s
                        )
                      );
                    }}
                    placeholder="รายละเอียดสั้นๆ (ไม่บังคับ)"
                    aria-label="รายละเอียด"
                  />
                </div>
              </DraggableItem>
            ))}
          </RepeatableSection>
          )}

          {(show("faq") || !focused) && (
          <RepeatableSection
            title="คำถามที่พบบ่อย"
            count={form.faq.length}
            addLabel="เพิ่มคำถาม"
            onAdd={() =>
              patchList("faq", (list) => [...list, { id: uid(), q: "", a: "" }])
            }
          >
            {form.faq.map((item) => (
              <DraggableItem
                key={item.id}
                id={item.id}
                variant="inline"
                onMove={(a, b) =>
                  patchList("faq", (list) => reorderById(list, a, b))
                }
                onRemove={() =>
                  patchList("faq", (list) => list.filter((f) => f.id !== item.id))
                }
              >
                <div className="flex w-full flex-col gap-2">
                  <div className="space-y-1">
                    <Label className="text-[11px] font-semibold text-navy">
                      Q — คำถาม
                    </Label>
                    <Input
                      value={item.q}
                      onChange={(e) => {
                        const value = e.target.value;
                        patchList("faq", (list) =>
                          list.map((f) =>
                            f.id === item.id ? { ...f, q: value } : f
                          )
                        );
                      }}
                      placeholder="เช่น แผนนี้ครอบคลุมโรคร้ายแรงหรือไม่?"
                      aria-label="คำถาม"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px] font-semibold text-navy">
                      A — คำตอบ
                    </Label>
                    <Textarea
                      value={item.a}
                      onChange={(e) => {
                        const value = e.target.value;
                        patchList("faq", (list) =>
                          list.map((f) =>
                            f.id === item.id ? { ...f, a: value } : f
                          )
                        );
                      }}
                      placeholder="คำตอบสั้นๆ ที่เข้าใจง่าย"
                      aria-label="คำตอบ"
                      className="min-h-[72px]"
                    />
                  </div>
                </div>
              </DraggableItem>
            ))}
          </RepeatableSection>
          )}
        </TabsContent>
        )}

        {(show("cta") || !focused) && (
        <TabsContent value="cta" className="space-y-4">
          <PlanSectionNavEditor
            value={form.sectionNav}
            focusKey="cta"
            onChange={(sectionNav) => patch({ sectionNav })}
          />
          <Card>
            <CardHeader>
              <CardTitle className="text-base">บล็อก สนใจแผนนี้?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1.5">
                <Label className="text-xs">หัวข้อ</Label>
                <Input
                  value={form.cta.title}
                  onChange={(e) =>
                    patch({ cta: { ...form.cta, title: e.target.value } })
                  }
                  placeholder="สนใจแผนนี้?"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">คำอธิบาย</Label>
                <Textarea
                  value={form.cta.body}
                  onChange={(e) =>
                    patch({ cta: { ...form.cta, body: e.target.value } })
                  }
                  className="min-h-[80px]"
                  placeholder="ปรึกษาฟรี ไม่มีค่าใช้จ่าย..."
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">ปุ่มหลัก</Label>
                <Input
                  value={form.cta.primaryLabel}
                  onChange={(e) =>
                    patch({ cta: { ...form.cta, primaryLabel: e.target.value } })
                  }
                  placeholder="ขอใบเสนอราคา"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">ป้ายปุ่ม LINE</Label>
                <Input
                  value={form.cta.lineLabel}
                  onChange={(e) =>
                    patch({ cta: { ...form.cta, lineLabel: e.target.value } })
                  }
                  placeholder="LINE @377oddcr"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">ลิงก์ LINE</Label>
                <Input
                  value={form.cta.lineUrl}
                  onChange={(e) =>
                    patch({ cta: { ...form.cta, lineUrl: e.target.value } })
                  }
                  placeholder="https://line.me/ti/p/@377oddcr"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        )}

        {(show("images") || !focused) && (
        <TabsContent value="images">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">รูปภาพแผนประกัน</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                ขนาดแนะนำ: อัตราส่วน{" "}
                <span className="font-semibold text-slate-800">16:10</span>
                {" · "}
                อย่างน้อย{" "}
                <span className="font-semibold text-slate-800">1200 × 750 px</span>
                {" "}
                (JPG หรือ PNG)
              </p>
              <div className="space-y-2">
                <Label>เลือกรูปจากคลังสื่อ</Label>
                <MediaPicker
                  value={form.coverMediaId}
                  previewUrl={form.imageUrl || null}
                  triggerLabel="เลือกภาพ"
                  hint="16:10 · 1200×750 px"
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
        )}

        {(show("seo") || !focused) && (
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
        )}

        {(show("advanced") || !focused) && (
        <TabsContent value="advanced">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">ตั้งค่าขั้นสูง</CardTitle>
            </CardHeader>
            <CardContent className={gridClass}>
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
                <p className="text-xs text-slate-500">
                  ใช้ไฟล์ที่มีอยู่จริง เช่น plan-detail.html หรือ plan-health.html
                  (ไฟล์ที่ไม่มีจะทำให้พรีวิวพัง)
                </p>
              </div>
              <div className="space-y-2">
                <Label>หมวดหมู่ที่แสดงบนเว็บ</Label>
                <Select
                  value={form.categoryKey}
                  onChange={(e) => patch({ categoryKey: e.target.value })}
                >
                  {allCategories.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label} ({o.value})
                    </option>
                  ))}
                </Select>
                <p className="text-xs text-slate-500">
                  จัดการรายการหมวดได้ที่หน้าแผนประกัน
                </p>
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
        )}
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
        {!compact && (
          <Button type="button" variant="outline" asChild>
            <a
              href={buildSitePlanUrl(form.pageUrl, form.slug)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Eye className="h-4 w-4" />
              ดูตัวอย่าง
            </a>
          </Button>
        )}
      </div>
    </div>
  );
}
