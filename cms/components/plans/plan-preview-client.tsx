"use client";

import type { Plan, PlanGroup } from "@prisma/client";
import { PlanForm, type PlanCategoryOption } from "@/components/plans/plan-form";
import { EntityPreviewEditor } from "@/components/pages/entity-preview-editor";

const PLAN_PARTS = [
  { id: "overview", label: "ภาพรวม" },
  { id: "images", label: "รูปภาพ" },
  { id: "stats", label: "ตัวเลขเด่น" },
  { id: "highlights", label: "จุดเด่น" },
  { id: "planInfo", label: "ข้อมูลแผน" },
  { id: "suitable", label: "เหมาะกับใคร" },
  { id: "faq", label: "FAQ" },
  { id: "cta", label: "สนใจแผนนี้" },
  { id: "seo", label: "SEO" },
  { id: "advanced", label: "ขั้นสูง" },
];

type Props = {
  plan: Plan;
  previewUrl: string;
  openSiteUrl: string;
  categories: PlanCategoryOption[];
};

export function PlanPreviewClient({
  plan,
  previewUrl,
  openSiteUrl,
  categories,
}: Props) {
  return (
    <EntityPreviewEditor
      title={plan.title}
      subtitle={`${plan.pageUrl} · /${plan.slug}`}
      status={plan.status}
      backHref="/plans"
      backLabel="กลับรายการ"
      previewUrl={previewUrl}
      openSiteUrl={openSiteUrl}
      drawerClassName="w-[22rem]"
      previewPadClassName="pr-[22rem]"
      parts={PLAN_PARTS}
    >
      {({ refreshPreview, refreshToken, iframeReady, activePart, iframeRef }) => (
        <PlanForm
          mode="edit"
          plan={plan}
          compact
          focusPart={activePart}
          iframeRef={iframeRef}
          refreshToken={refreshToken}
          iframeReady={iframeReady}
          categoryOptions={categories}
          onSaved={refreshPreview}
        />
      )}
    </EntityPreviewEditor>
  );
}

export type { PlanCategoryOption, PlanGroup };
