import { requireSession } from "@/lib/session";
import { AdminShell } from "@/components/admin/admin-shell";
import { isInstalled } from "@/lib/install";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!isInstalled()) redirect("/install");
  const session = await requireSession();

  return (
    <AdminShell userName={session.user.name} userEmail={session.user.email}>
      {children}
    </AdminShell>
  );
}
