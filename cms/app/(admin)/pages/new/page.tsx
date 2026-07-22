import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/admin/page-header";
import { CreatePageForm } from "@/components/pages/create-page-form";
import { Button } from "@/components/ui/button";

export const metadata = { title: "สร้างหน้า" };

export default function NewPagePage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="sm">
          <Link href="/pages">
            <ArrowLeft className="h-4 w-4" />
            กลับ
          </Link>
        </Button>
      </div>
      <PageHeader title="สร้างหน้าใหม่" description="ตั้งชื่อหน้าและข้อมูลเบื้องต้นสำหรับแสดงบนเว็บ" />
      <CreatePageForm />
    </div>
  );
}
