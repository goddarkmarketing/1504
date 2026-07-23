import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/page-header";
import { ContentCategoriesManager } from "@/components/articles/content-categories-manager";

export const metadata = { title: "หมวดหมู่บทความ" };

export default async function ArticleCategoriesPage() {
  const items = await prisma.category.findMany({
    where: { type: "ARTICLE" },
    orderBy: { name: "asc" },
    include: { _count: { select: { articles: true } } },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="หมวดหมู่บทความ"
        description="จัดการหมวดหมู่ที่ใช้จัดกลุ่มบทความบนเว็บไซต์"
      />
      <ContentCategoriesManager
        initialItems={items}
        categoryType="ARTICLE"
        listHref="/articles"
        countLabel="บทความ"
      />
    </div>
  );
}
