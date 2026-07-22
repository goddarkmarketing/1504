import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/api-auth";
import { logActivity } from "@/lib/activity";

const schema = z.object({
  title: z.string().min(1),
  linkUrl: z.string().optional().nullable(),
  pageSlug: z.string().optional().nullable(),
  mediaId: z.string().optional().nullable(),
  sortOrder: z.number().int().optional(),
  isActive: z.boolean().optional(),
});

export async function GET() {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;
  const items = await prisma.banner.findMany({ orderBy: { sortOrder: "asc" } });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "ข้อมูลไม่ถูกต้อง" }, { status: 400 });
  }

  const last = await prisma.banner.findFirst({ orderBy: { sortOrder: "desc" } });
  const item = await prisma.banner.create({
    data: {
      title: parsed.data.title,
      linkUrl: parsed.data.linkUrl || null,
      pageSlug: parsed.data.pageSlug || null,
      mediaId: parsed.data.mediaId || null,
      isActive: parsed.data.isActive ?? true,
      sortOrder: parsed.data.sortOrder ?? (last?.sortOrder ?? -1) + 1,
    },
  });

  await logActivity({
    userId: auth.session.user.id,
    action: "CREATE",
    entityType: "Banner",
    entityId: item.id,
  });

  return NextResponse.json(item, { status: 201 });
}
