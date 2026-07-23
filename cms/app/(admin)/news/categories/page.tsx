import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/page-header";
import { ContentCategoriesManager } from "@/components/articles/content-categories-manager";

export const metadata = { title: "หมวดหมู่ข่าวสาร" };

export default async function NewsCategoriesPage() {
  const items = await prisma.category.findMany({
    where: { type: "NEWS" },
    orderBy: { name: "asc" },
    include: { _count: { select: { articles: true } } },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="หมวดหมู่ข่าวสาร"
        description="จัดการหมวดหมู่ที่ใช้จัดกลุ่มข่าวสารและกิจกรรมบนเว็บไซต์"
      />
      <ContentCategoriesManager
        initialItems={items}
        categoryType="NEWS"
        listHref="/news"
        countLabel="ข่าว"
      />
    </div>
  );
}
