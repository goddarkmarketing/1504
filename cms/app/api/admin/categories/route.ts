import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/api-auth";
import { logActivity } from "@/lib/activity";
import { slugify } from "@/lib/slug";

const schema = z.object({
  name: z.string().min(1),
  slug: z.string().optional(),
  type: z.string().optional(),
});

export async function GET() {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;

  const items = await prisma.category.findMany({
    where: { type: "ARTICLE" },
    orderBy: { name: "asc" },
    include: { _count: { select: { articles: true } } },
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

  const slug = slugify(parsed.data.slug || parsed.data.name);
  if (!slug) return NextResponse.json({ error: "slug ไม่ถูกต้อง" }, { status: 400 });

  const exists = await prisma.category.findUnique({ where: { slug } });
  if (exists) return NextResponse.json({ error: "slug นี้ถูกใช้แล้ว" }, { status: 409 });

  const item = await prisma.category.create({
    data: {
      name: parsed.data.name,
      slug,
      type: parsed.data.type || "ARTICLE",
    },
  });

  await logActivity({
    userId: auth.session.user.id,
    action: "CREATE",
    entityType: "Category",
    entityId: item.id,
  });

  return NextResponse.json(item, { status: 201 });
}
