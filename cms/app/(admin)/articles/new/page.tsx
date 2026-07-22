import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/page-header";
import { CreateArticleForm } from "@/components/articles/create-article-form";
import { Button } from "@/components/ui/button";

export const metadata = { title: "เขียนบทความ" };

export default async function NewArticlePage() {
  const categories = await prisma.category.findMany({
    where: { type: "ARTICLE" },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost" size="sm">
        <Link href="/articles">
          <ArrowLeft className="h-4 w-4" />
          กลับ
        </Link>
      </Button>
      <PageHeader title="เขียนบทความใหม่" description="สร้างบทความและเลือกภาพปกจากคลังสื่อ" />
      <CreateArticleForm categories={categories} />
    </div>
  );
}
