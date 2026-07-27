import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  FORM_SETTING_KEYS,
  sanitizeFormConfig,
  type FormKind,
  type LeadFormConfig,
} from "@/lib/forms";

export async function GET() {
  const keys = Object.values(FORM_SETTING_KEYS);
  const rows = await prisma.siteSetting.findMany({
    where: { key: { in: keys } },
    select: { key: true, value: true },
  });
  const byKey = Object.fromEntries(rows.map((r) => [r.key, r.value]));

  const forms: Record<FormKind, LeadFormConfig> = {
    consult: sanitizeFormConfig("consult", byKey[FORM_SETTING_KEYS.consult]),
    contact: sanitizeFormConfig("contact", byKey[FORM_SETTING_KEYS.contact]),
    quote: sanitizeFormConfig("quote", byKey[FORM_SETTING_KEYS.quote]),
  };

  return NextResponse.json(forms, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-store, max-age=0, must-revalidate",
    },
  });
}
