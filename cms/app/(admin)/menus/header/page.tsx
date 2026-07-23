import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/page-header";
import { HeaderMenusTable } from "@/components/menus/header-menus-table";

export const metadata = { title: "เมนู Header" };

export default async function HeaderMenusPage() {
  const items = await prisma.menuItem.findMany({
    where: { location: "HEADER", parentId: null },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="เมนู Header"
        description="จัดการลิงก์เมนูด้านบนของเว็บไซต์ — แสดงเฉพาะรายการที่มีอยู่จริง"
      />
      <HeaderMenusTable initialItems={items} />
    </div>
  );
}
