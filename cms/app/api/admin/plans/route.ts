import { NextResponse } from "next/server";
import { z } from "zod";
import { PlanGroup, PublishStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/api-auth";
import { logActivity } from "@/lib/activity";
import { slugify } from "@/lib/slug";

const planSchema = z.object({
  title: z.string().min(1),
  slug: z.string().optional(),
  excerpt: z.string().optional().nullable(),
  group: z.nativeEnum(PlanGroup).optional(),
  categoryKey: z.string().min(1),
  tagLabel: z.string().optional().nullable(),
  tagColor: z.string().optional().nullable(),
  pageUrl: z.string().min(1),
  imageUrl: z.string().optional().nullable(),
  coverMediaId: z.string().optional().nullable(),
  consultType: z.string().optional().nullable(),
  overviewBody: z.string().optional().nullable(),
  contentBlocks: z.any().optional().nullable(),
  sectionNav: z.any().optional().nullable(),
  stats: z.any().optional().nullable(),
  highlights: z.any().optional().nullable(),
  planInfo: z.any().optional().nullable(),
  suitable: z.any().optional().nullable(),
  faq: z.any().optional().nullable(),
  cta: z.any().optional().nullable(),
  status: z.nativeEnum(PublishStatus).optional(),
  sortOrder: z.number().int().optional(),
  isVisible: z.boolean().optional(),
  metaTitle: z.string().optional().nullable(),
  metaDescription: z.string().optional().nullable(),
});

export async function GET() {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;

  const plans = await prisma.plan.findMany({
    orderBy: [
      { isPinned: "desc" },
      { pinnedAt: "desc" },
      { group: "asc" },
      { sortOrder: "asc" },
      { title: "asc" },
    ],
  });
  return NextResponse.json(plans);
}

export async function POST(req: Request) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;

  try {
    const parsed = planSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "ข้อมูลไม่ถูกต้อง" }, { status: 400 });
    }

    const slug = slugify(parsed.data.slug || parsed.data.title);
    if (!slug) return NextResponse.json({ error: "slug ไม่ถูกต้อง" }, { status: 400 });

    const exists = await prisma.plan.findUnique({ where: { slug } });
    if (exists) return NextResponse.json({ error: "slug นี้ถูกใช้แล้ว" }, { status: 409 });

    const last = await prisma.plan.findFirst({
      where: { group: parsed.data.group || "LIFE" },
      orderBy: { sortOrder: "desc" },
    });

    const plan = await prisma.plan.create({
      data: {
        title: parsed.data.title,
        slug,
        excerpt: parsed.data.excerpt || null,
        group: parsed.data.group || "LIFE",
        categoryKey: parsed.data.categoryKey,
        tagLabel: parsed.data.tagLabel || null,
        tagColor: parsed.data.tagColor || null,
        pageUrl: parsed.data.pageUrl,
        imageUrl: parsed.data.imageUrl || null,
        coverMediaId: parsed.data.coverMediaId || null,
        consultType: parsed.data.consultType || null,
        overviewBody: parsed.data.overviewBody || null,
        stats: parsed.data.stats ?? undefined,
        highlights: parsed.data.highlights ?? undefined,
        planInfo: parsed.data.planInfo ?? undefined,
        suitable: parsed.data.suitable ?? undefined,
        faq: parsed.data.faq ?? undefined,
        cta: parsed.data.cta ?? undefined,
        status: parsed.data.status || "DRAFT",
        sortOrder: parsed.data.sortOrder ?? (last?.sortOrder ?? -1) + 1,
        isVisible: parsed.data.isVisible ?? true,
        metaTitle: parsed.data.metaTitle || null,
        metaDescription: parsed.data.metaDescription || null,
      },
    });

    await logActivity({
      userId: auth.session.user.id,
      action: "CREATE",
      entityType: "Plan",
      entityId: plan.id,
      meta: { slug: plan.slug },
    });

    return NextResponse.json(plan, { status: 201 });
  } catch (err) {
    console.error("[POST /api/admin/plans]", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "บันทึกไม่สำเร็จ" },
      { status: 500 }
    );
  }
}
