import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/page-header";
import { UsersManager } from "@/components/users/users-manager";

export const metadata = { title: "ผู้ใช้งาน" };

export default async function UsersPage() {
  const session = await requireAdmin();
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      lastLoginAt: true,
      createdAt: true,
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader title="ผู้ใช้งาน" description="จัดการผู้ดูแลระบบและสิทธิ์การเข้าถึง" />
      <UsersManager initialUsers={users} currentUserId={session.user.id} />
    </div>
  );
}
