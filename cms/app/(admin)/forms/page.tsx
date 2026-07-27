import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/page-header";
import { FormsManager } from "@/components/forms/forms-manager";
import {
  FORM_SETTING_KEYS,
  sanitizeFormConfig,
  type FormKind,
  type LeadFormConfig,
} from "@/lib/forms";

export const metadata = { title: "ฟอร์ม" };

export default async function FormsPage() {
  const keys = Object.values(FORM_SETTING_KEYS);
  const rows = await prisma.siteSetting.findMany({
    where: { key: { in: keys } },
  });
  const byKey = Object.fromEntries(rows.map((r) => [r.key, r.value]));

  const initialForms: Record<FormKind, LeadFormConfig> = {
    consult: sanitizeFormConfig("consult", byKey[FORM_SETTING_KEYS.consult]),
    contact: sanitizeFormConfig("contact", byKey[FORM_SETTING_KEYS.contact]),
    quote: sanitizeFormConfig("quote", byKey[FORM_SETTING_KEYS.quote]),
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="ฟอร์ม"
        description="แก้ไขหัวข้อ ป้ายกำกับ ตัวเลือก และข้อความสำเร็จของฟอร์มบนเว็บไซต์"
      />
      <FormsManager initialForms={initialForms} />
    </div>
  );
}
