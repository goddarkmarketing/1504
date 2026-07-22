import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/api-auth";
import { logActivity } from "@/lib/activity";

const schema = z.object({
  key: z.string().min(1),
  label: z.string().optional().nullable(),
  value: z.string().min(1),
  isPublic: z.boolean().optional(),
});

export async function GET() {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;
  const items = await prisma.contactInfo.findMany({ orderBy: { key: "asc" } });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "ข้อมูลไม่ถูกต้อง" }, { status: 400 });
  }

  const exists = await prisma.contactInfo.findUnique({ where: { key: parsed.data.key } });
  if (exists) {
    return NextResponse.json({ error: "key นี้ถูกใช้แล้ว" }, { status: 409 });
  }

  const item = await prisma.contactInfo.create({
    data: {
      key: parsed.data.key,
      label: parsed.data.label || null,
      value: parsed.data.value,
      isPublic: parsed.data.isPublic ?? true,
    },
  });

  await logActivity({
    userId: auth.session.user.id,
    action: "CREATE",
    entityType: "ContactInfo",
    entityId: item.id,
  });

  return NextResponse.json(item, { status: 201 });
}
