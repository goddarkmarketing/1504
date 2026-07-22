import { NextResponse } from "next/server";
import { z } from "zod";
import { MenuLocation } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/api-auth";
import { logActivity } from "@/lib/activity";

const schema = z.object({
  label: z.string().min(1),
  url: z.string().min(1),
  location: z.nativeEnum(MenuLocation).optional(),
  sortOrder: z.number().int().optional(),
  isVisible: z.boolean().optional(),
  parentId: z.string().optional().nullable(),
});

export async function GET() {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;
  const items = await prisma.menuItem.findMany({
    orderBy: [{ location: "asc" }, { sortOrder: "asc" }],
  });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "ข้อมูลไม่ถูกต้อง" }, { status: 400 });
  }

  const location = parsed.data.location || "HEADER";
  const last = await prisma.menuItem.findFirst({
    where: { location },
    orderBy: { sortOrder: "desc" },
  });

  const item = await prisma.menuItem.create({
    data: {
      label: parsed.data.label,
      url: parsed.data.url,
      location,
      isVisible: parsed.data.isVisible ?? true,
      parentId: parsed.data.parentId || null,
      sortOrder: parsed.data.sortOrder ?? (last?.sortOrder ?? -1) + 1,
    },
  });

  await logActivity({
    userId: auth.session.user.id,
    action: "CREATE",
    entityType: "MenuItem",
    entityId: item.id,
  });

  return NextResponse.json(item, { status: 201 });
}
