import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PlanForm } from "@/components/plans/plan-form";
import { StatusBadge } from "@/components/admin/status-badge";
import { Button } from "@/components/ui/button";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const plan = await prisma.plan.findUnique({ where: { id }, select: { title: true } });
  return { title: plan ? `แก้ไข: ${plan.title}` : "แก้ไขแผน" };
}

export default async function EditPlanPage({ params }: Props) {
  const { id } = await params;
  const plan = await prisma.plan.findUnique({ where: { id } });
  if (!plan) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Button asChild variant="ghost" size="sm">
          <Link href="/plans">
            <ArrowLeft className="h-4 w-4" />
            กลับ
          </Link>
        </Button>
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-semibold text-slate-900">แก้ไขแผนประกัน</h2>
            <StatusBadge status={plan.status} />
          </div>
          <p className="text-sm text-slate-500">
            {plan.title} · {plan.pageUrl}
          </p>
        </div>
      </div>
      <PlanForm mode="edit" plan={plan} />
    </div>
  );
}
