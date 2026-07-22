import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/page-header";
import { SettingsForm } from "@/components/settings/settings-form";

export const metadata = { title: "ตั้งค่า" };

export default async function SettingsPage() {
  const rows = await prisma.siteSetting.findMany();
  const initial = Object.fromEntries(rows.map((r) => [r.key, r.value]));

  return (
    <div className="space-y-6">
      <PageHeader title="ตั้งค่า" description="ตั้งค่าทั่วไปของเว็บไซต์" />
      <SettingsForm initial={initial} />
    </div>
  );
}
