import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/api-auth";
import { logActivity } from "@/lib/activity";

const upsertSchema = z.object({
  items: z.array(
    z.object({
      key: z.string().min(1),
      value: z.any(),
    })
  ),
});

export async function GET() {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;
  const settings = await prisma.siteSetting.findMany({ orderBy: { key: "asc" } });
  return NextResponse.json(settings);
}

export async function PUT(req: Request) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;

  const parsed = upsertSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "ข้อมูลไม่ถูกต้อง" }, { status: 400 });
  }

  await prisma.$transaction(
    parsed.data.items.map((item) =>
      prisma.siteSetting.upsert({
        where: { key: item.key },
        update: { value: item.value },
        create: { key: item.key, value: item.value },
      })
    )
  );

  await logActivity({
    userId: auth.session.user.id,
    action: "UPDATE",
    entityType: "SiteSetting",
    entityId: null,
    meta: { keys: parsed.data.items.map((i) => i.key) },
  });

  const settings = await prisma.siteSetting.findMany({ orderBy: { key: "asc" } });
  return NextResponse.json(settings);
}
