import { NextResponse } from "next/server";
import { z } from "zod";
import { PlanGroup, PublishStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/api-auth";
import { logActivity } from "@/lib/activity";
import { slugify } from "@/lib/slug";

const updateSchema = z.object({
  title: z.string().min(1).optional(),
  slug: z.string().optional(),
  excerpt: z.string().optional().nullable(),
  group: z.nativeEnum(PlanGroup).optional(),
  categoryKey: z.string().min(1).optional(),
  tagLabel: z.string().optional().nullable(),
  tagColor: z.string().optional().nullable(),
  pageUrl: z.string().min(1).optional(),
  imageUrl: z.string().optional().nullable(),
  coverMediaId: z.string().optional().nullable(),
  consultType: z.string().optional().nullable(),
  overviewBody: z.string().optional().nullable(),
  stats: z.any().optional().nullable(),
  highlights: z.any().optional().nullable(),
  planInfo: z.any().optional().nullable(),
  suitable: z.any().optional().nullable(),
  faq: z.any().optional().nullable(),
  status: z.nativeEnum(PublishStatus).optional(),
  sortOrder: z.number().int().optional(),
  isVisible: z.boolean().optional(),
  metaTitle: z.string().optional().nullable(),
  metaDescription: z.string().optional().nullable(),
});

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;
  const { id } = await ctx.params;
  const plan = await prisma.plan.findUnique({ where: { id } });
  if (!plan) return NextResponse.json({ error: "ไม่พบแผนประกัน" }, { status: 404 });
  return NextResponse.json(plan);
}

export async function PATCH(req: Request, ctx: Ctx) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;
  const { id } = await ctx.params;

  const parsed = updateSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "ข้อมูลไม่ถูกต้อง" }, { status: 400 });
  }

  const existing = await prisma.plan.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "ไม่พบแผนประกัน" }, { status: 404 });

  let slug = existing.slug;
  if (parsed.data.slug) {
    slug = slugify(parsed.data.slug);
    if (!slug) return NextResponse.json({ error: "slug ไม่ถูกต้อง" }, { status: 400 });
    const clash = await prisma.plan.findFirst({ where: { slug, NOT: { id } } });
    if (clash) return NextResponse.json({ error: "slug นี้ถูกใช้แล้ว" }, { status: 409 });
  }

  const plan = await prisma.plan.update({
    where: { id },
    data: {
      ...parsed.data,
      slug,
    },
  });

  await logActivity({
    userId: auth.session.user.id,
    action: "UPDATE",
    entityType: "Plan",
    entityId: plan.id,
  });

  return NextResponse.json(plan);
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;
  const { id } = await ctx.params;

  const existing = await prisma.plan.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "ไม่พบแผนประกัน" }, { status: 404 });

  await prisma.plan.delete({ where: { id } });
  await logActivity({
    userId: auth.session.user.id,
    action: "DELETE",
    entityType: "Plan",
    entityId: id,
    meta: { slug: existing.slug },
  });

  return NextResponse.json({ ok: true });
}
