import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/api-auth";
import { logActivity } from "@/lib/activity";
import {
  FORM_SETTING_KEYS,
  sanitizeFormConfig,
  type FormKind,
  type LeadFormConfig,
} from "@/lib/forms";

const kindSchema = z.enum(["consult", "contact", "quote"]);

const optionSchema = z.object({
  value: z.string().min(1),
  label: z.string().min(1),
  icon: z.string().optional(),
});

const fieldSchema = z.object({
  name: z.string().min(1),
  label: z.string().min(1),
  placeholder: z.string().optional(),
  required: z.boolean().optional(),
  enabled: z.boolean().optional(),
});

const formSchema = z.object({
  id: kindSchema,
  title: z.string().min(1),
  subtitle: z.string().optional(),
  submitLabel: z.string().min(1),
  successMessage: z.string().min(1),
  plansLabel: z.string().optional(),
  fields: z.array(fieldSchema).min(1),
  insuranceOptions: z.array(optionSchema).default([]),
  planOptions: z.array(optionSchema).optional(),
});

async function loadAllForms(): Promise<Record<FormKind, LeadFormConfig>> {
  const keys = Object.values(FORM_SETTING_KEYS);
  const rows = await prisma.siteSetting.findMany({
    where: { key: { in: keys } },
  });
  const byKey = Object.fromEntries(rows.map((r) => [r.key, r.value]));

  return {
    consult: sanitizeFormConfig("consult", byKey[FORM_SETTING_KEYS.consult]),
    contact: sanitizeFormConfig("contact", byKey[FORM_SETTING_KEYS.contact]),
    quote: sanitizeFormConfig("quote", byKey[FORM_SETTING_KEYS.quote]),
  };
}

export async function GET() {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;
  return NextResponse.json(await loadAllForms());
}

export async function PUT(req: Request) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;

  const body = await req.json();
  const kindParsed = kindSchema.safeParse(body?.kind ?? body?.id);
  if (!kindParsed.success) {
    return NextResponse.json({ error: "ชนิดฟอร์มไม่ถูกต้อง" }, { status: 400 });
  }
  const kind = kindParsed.data;
  const parsed = formSchema.safeParse({ ...body, id: kind });
  if (!parsed.success) {
    return NextResponse.json({ error: "ข้อมูลไม่ถูกต้อง", details: parsed.error.flatten() }, { status: 400 });
  }

  const value = sanitizeFormConfig(kind, parsed.data);
  const key = FORM_SETTING_KEYS[kind];

  await prisma.siteSetting.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });

  await logActivity({
    userId: auth.session.user.id,
    action: "UPDATE",
    entityType: "Form",
    entityId: kind,
    meta: { key },
  });

  return NextResponse.json(value);
}
