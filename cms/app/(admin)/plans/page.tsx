import Link from "next/link";
import { Suspense } from "react";
import { Pencil, Pin } from "lucide-react";
import { Prisma, PublishStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { PageHeader } from "@/components/admin/page-header";
import { PublishStatusSelect } from "@/components/admin/publish-status-select";
import { DeletePlanButton } from "@/components/plans/delete-plan-button";
import { PinPlanButton } from "@/components/plans/pin-plan-button";
import { PlansFilters } from "@/components/plans/plans-filters";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { planGroupOptions } from "@/lib/plan-constants";

export const metadata = { title: "แผนประกัน" };

type Props = {
  searchParams: Promise<{ q?: string; category?: string; status?: string }>;
};

export default async function PlansListPage({ searchParams }: Props) {
  const sp = await searchParams;
  const q = (sp.q || "").trim();
  const category = (sp.category || "").trim();
  const statusRaw = (sp.status || "").trim().toUpperCase();
  const status =
    statusRaw === "DRAFT" || statusRaw === "PUBLISHED"
      ? (statusRaw as PublishStatus)
      : undefined;

  const where: Prisma.PlanWhereInput = {
    ...(status ? { status } : {}),
    ...(category ? { categoryKey: category } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q } },
            { slug: { contains: q } },
            { excerpt: { contains: q } },
          ],
        }
      : {}),
  };

  const [plans, categories] = await Promise.all([
    prisma.plan.findMany({
      where,
      orderBy: [
        { isPinned: "desc" },
        { pinnedAt: "desc" },
        { group: "asc" },
        { sortOrder: "asc" },
        { title: "asc" },
      ],
    }),
    prisma.category.findMany({
      where: { type: "PLAN" },
      orderBy: [{ group: "asc" }, { name: "asc" }],
    }),
  ]);

  const categoryLabel = Object.fromEntries(
    categories.map((c) => [c.slug, c.name])
  );
  const groupLabel = Object.fromEntries(
    planGroupOptions.map((g) => [g.value, g.label])
  );

  return (
    <div className="space-y-6" data-feedback-id="package-list">
      <PageHeader
        title="แผนประกัน"
        description="เพิ่ม แก้ไข หรือปิดการแสดงแผนประกัน — กดแก้ไขเพื่อดูพรีวิวหน้าเว็บแบบ Visual"
        actionHref="/plans/new"
        actionLabel="เพิ่มแผน"
      />
      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline" size="sm">
          <Link href="/pages/preview/services">แก้ไขหน้าบริการ (Visual)</Link>
        </Button>
        <Button asChild variant="outline" size="sm">
          <Link href="/plans/categories">จัดการหมวดหมู่</Link>
        </Button>
      </div>

      <Suspense
        fallback={
          <div className="h-14 animate-pulse rounded-xl border border-slate-200 bg-slate-50" />
        }
      >
        <PlansFilters
          categories={categories.map((c) => ({
            value: c.slug,
            label: c.name,
          }))}
          q={q}
          category={category}
          status={status || ""}
        />
      </Suspense>

      <Card>
        <CardContent className="p-0">
          {plans.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">
              {q || category || status
                ? "ไม่พบแผนที่ตรงกับตัวกรอง"
                : "ยังไม่มีแผนประกัน — กดเพิ่มแผนเพื่อเริ่มต้น"}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-medium">แผน</th>
                    <th className="px-4 py-3 font-medium">กลุ่ม</th>
                    <th className="px-4 py-3 font-medium">หมวด</th>
                    <th className="px-4 py-3 font-medium">สถานะ</th>
                    <th className="px-4 py-3 font-medium">ลำดับ</th>
                    <th className="px-4 py-3 font-medium">อัปเดต</th>
                    <th className="px-4 py-3 font-medium" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {plans.map((plan) => (
                    <tr key={plan.id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-16 shrink-0 overflow-hidden rounded-md bg-slate-100">
                            {plan.imageUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={plan.imageUrl}
                                alt={plan.title}
                                className="h-full w-full object-cover"
                              />
                            ) : null}
                          </div>
                          <div>
                            <p className="flex flex-wrap items-center gap-1.5 font-medium text-slate-900">
                              {plan.isPinned ? (
                                <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                                  <Pin className="h-3 w-3" />
                                  ปักหมุด
                                </span>
                              ) : null}
                              {plan.title}
                            </p>
                            <p className="text-xs text-slate-500">
                              /{plan.slug}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="muted">
                          {groupLabel[plan.group] || plan.group}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        {categoryLabel[plan.categoryKey] || plan.categoryKey}
                      </td>
                      <td className="px-4 py-3">
                        <PublishStatusSelect
                          resource="plans"
                          id={plan.id}
                          status={plan.status}
                        />
                      </td>
                      <td className="px-4 py-3">{plan.sortOrder}</td>
                      <td className="px-4 py-3 text-slate-500">
                        {formatDate(plan.updatedAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <PinPlanButton
                            planId={plan.id}
                            isPinned={plan.isPinned}
                          />
                          <Button asChild size="sm" variant="outline">
                            <Link href={`/plans/${plan.id}`}>
                              <Pencil className="h-3.5 w-3.5" />
                              แก้ไข
                            </Link>
                          </Button>
                          <DeletePlanButton
                            planId={plan.id}
                            planTitle={plan.title}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
