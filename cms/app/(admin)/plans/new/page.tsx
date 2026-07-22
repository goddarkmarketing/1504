import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/admin/page-header";
import { PlanForm } from "@/components/plans/plan-form";
import { Button } from "@/components/ui/button";

export const metadata = { title: "เพิ่มแผนประกัน" };

export default function NewPlanPage() {
  return (
    <div className="space-y-6">
      <Button asChild variant="ghost" size="sm">
        <Link href="/plans">
          <ArrowLeft className="h-4 w-4" />
          กลับ
        </Link>
      </Button>
      <PageHeader
        title="เพิ่มแผนประกัน"
        description="สร้างแผนประกันใหม่เพื่อแสดงในหน้าบริการของเรา"
      />
      <PlanForm mode="create" />
    </div>
  );
}
