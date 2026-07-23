import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/page-header";
import { PlanCategoriesManager } from "@/components/plans/plan-categories-manager";

export const metadata = { title: "หมวดหมู่แผนประกัน" };

export default async function PlanCategoriesPage() {
  const categories = await prisma.category.findMany({
    where: { type: "PLAN" },
    orderBy: [{ group: "asc" }, { name: "asc" }],
  });

  const planCounts = await prisma.plan.groupBy({
    by: ["categoryKey"],
    _count: true,
  });
  const countMap = Object.fromEntries(
    planCounts.map((r) => [r.categoryKey, r._count])
  );

  const categoryRows = categories.map((c) => ({
    ...c,
    _count: { plans: countMap[c.slug] || 0 },
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="หมวดหมู่แผนประกัน"
        description="เพิ่มหรือลบหมวดหมู่ — แต่ละหมวดแสดงจำนวนแผนที่ใช้"
      />
      <PlanCategoriesManager initialItems={categoryRows} />
    </div>
  );
}
