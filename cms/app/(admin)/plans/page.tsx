import Link from "next/link";
import { Pencil } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { PageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { planGroupOptions } from "@/lib/plan-constants";

export const metadata = { title: "แผนประกัน" };

export default async function PlansListPage() {
  const plans = await prisma.plan.findMany({
    orderBy: [{ group: "asc" }, { sortOrder: "asc" }, { title: "asc" }],
  });

  const groupLabel = Object.fromEntries(planGroupOptions.map((g) => [g.value, g.label]));

  return (
    <div className="space-y-6">
      <PageHeader
        title="แผนประกัน"
        description="เพิ่ม แก้ไข หรือปิดการแสดงแผนประกันบนเว็บไซต์"
        actionHref="/plans/new"
        actionLabel="เพิ่มแผน"
      />

      <Card>
        <CardContent className="p-0">
          {plans.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">ยังไม่มีแผนประกัน — กดเพิ่มแผนเพื่อเริ่มต้น</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-medium">แผน</th>
                    <th className="px-4 py-3 font-medium">กลุ่ม</th>
                    <th className="px-4 py-3 font-medium">หมวด</th>
                    <th className="px-4 py-3 font-medium">หน้าเว็บ</th>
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
                            <p className="font-medium text-slate-900">{plan.title}</p>
                            <p className="text-xs text-slate-500">/{plan.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="muted">{groupLabel[plan.group] || plan.group}</Badge>
                      </td>
                      <td className="px-4 py-3">{plan.categoryKey}</td>
                      <td className="px-4 py-3 text-slate-500">{plan.pageUrl}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={plan.status} />
                      </td>
                      <td className="px-4 py-3">{plan.sortOrder}</td>
                      <td className="px-4 py-3 text-slate-500">{formatDate(plan.updatedAt)}</td>
                      <td className="px-4 py-3 text-right">
                        <Button asChild size="sm" variant="outline">
                          <Link href={`/plans/${plan.id}`}>
                            <Pencil className="h-3.5 w-3.5" />
                            แก้ไข
                          </Link>
                        </Button>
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
