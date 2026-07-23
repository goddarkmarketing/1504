import { headers } from "next/headers";
import { notFound } from "next/navigation";
import type { PlanGroup } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { PlanPreviewClient } from "@/components/plans/plan-preview-client";
import { planDetailPreviewUrl, stripPreviewParams } from "@/lib/entity-preview";
import { planCategoryOptions } from "@/lib/plan-constants";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const plan = await prisma.plan.findUnique({ where: { id }, select: { title: true } });
  return { title: plan ? `แก้ไข: ${plan.title}` : "แก้ไขแผน" };
}

export default async function EditPlanPage({ params }: Props) {
  const { id } = await params;
  const [plan, dbCategories] = await Promise.all([
    prisma.plan.findUnique({ where: { id } }),
    prisma.category.findMany({
      where: { type: "PLAN" },
      orderBy: [{ group: "asc" }, { name: "asc" }],
    }),
  ]);
  if (!plan) notFound();

  const categories =
    dbCategories.length > 0
      ? dbCategories
          .filter((c) => c.group)
          .map((c) => ({
            value: c.slug,
            label: c.name,
            group: c.group as PlanGroup,
          }))
      : planCategoryOptions;

  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const proto = h.get("x-forwarded-proto") || "http";
  const cmsOrigin = `${proto}://${host}`;
  const previewUrl = planDetailPreviewUrl(plan, cmsOrigin);

  return (
    <PlanPreviewClient
      plan={plan}
      previewUrl={previewUrl}
      openSiteUrl={stripPreviewParams(previewUrl)}
      categories={categories}
    />
  );
}
