import { NextResponse } from "next/server";
import { z } from "zod";
import { PlanGroup } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/api-auth";
import { logActivity } from "@/lib/activity";
import { slugify } from "@/lib/slug";

const schema = z.object({
  name: z.string().min(1),
  slug: z.string().optional(),
  type: z.string().optional(),
  group: z.nativeEnum(PlanGroup).optional().nullable(),
});

export async function GET(req: Request) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") || "ARTICLE";

  const items = await prisma.category.findMany({
    where: { type },
    orderBy: [{ group: "asc" }, { name: "asc" }],
    include: { _count: { select: { articles: true } } },
  });

  if (type === "PLAN") {
    const keys = items.map((i) => i.slug);
    const planCounts =
      keys.length === 0
        ? []
        : await prisma.plan.groupBy({
            by: ["categoryKey"],
            where: { categoryKey: { in: keys } },
            _count: true,
          });
    const countMap = Object.fromEntries(
      planCounts.map((r) => [r.categoryKey, r._count])
    );
    return NextResponse.json(
      items.map((item) => ({
        ...item,
        _count: {
          articles: item._count.articles,
          plans: countMap[item.slug] || 0,
        },
      }))
    );
  }

  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "ข้อมูลไม่ถูกต้อง" }, { status: 400 });
  }

  const type = parsed.data.type || "ARTICLE";
  const slug = slugify(parsed.data.slug || parsed.data.name);
  if (!slug) return NextResponse.json({ error: "slug ไม่ถูกต้อง" }, { status: 400 });

  const exists = await prisma.category.findUnique({ where: { slug } });
  if (exists) return NextResponse.json({ error: "slug นี้ถูกใช้แล้ว" }, { status: 409 });

  if (type === "PLAN" && !parsed.data.group) {
    return NextResponse.json(
      { error: "กรุณาเลือกกลุ่มประกัน (ชีวิต / วินาศภัย)" },
      { status: 400 }
    );
  }

  const item = await prisma.category.create({
    data: {
      name: parsed.data.name,
      slug,
      type,
      group: type === "PLAN" ? parsed.data.group : null,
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
