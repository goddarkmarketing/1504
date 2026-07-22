import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/page-header";
import { ContactsManager } from "@/components/contacts/contacts-manager";

export const metadata = { title: "ข้อมูลติดต่อ" };

export default async function ContactsPage() {
  const items = await prisma.contactInfo.findMany({ orderBy: { key: "asc" } });

  return (
    <div className="space-y-6">
      <PageHeader
        title="ข้อมูลติดต่อ"
        description="ข้อมูลติดต่อที่แสดงบนเว็บไซต์"
      />
      <ContactsManager initialItems={items} />
    </div>
  );
}
