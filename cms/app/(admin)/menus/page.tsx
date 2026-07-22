import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/page-header";
import { MenusManager } from "@/components/menus/menus-manager";

export const metadata = { title: "เมนู" };

export default async function MenusPage() {
  const items = await prisma.menuItem.findMany({
    orderBy: [{ location: "asc" }, { sortOrder: "asc" }],
  });

  return (
    <div className="space-y-6">
      <PageHeader title="เมนู" description="จัดรายการเมนูด้านบนและด้านล่างของเว็บไซต์" />
      <MenusManager initialItems={items} />
    </div>
  );
}
