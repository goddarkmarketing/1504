import { NextResponse } from "next/server";
import { z } from "zod";
import { Prisma, PlanGroup, PublishStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/api-auth";
import { logActivity } from "@/lib/activity";
import { slugify } from "@/lib/slug";
import { parsePlanContentBlocks } from "@/lib/plan-content-blocks";
import { parsePlanSectionNav } from "@/lib/plan-section-nav";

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
  isPinned: z.boolean().optional(),
  pinnedAt: z.string().datetime().optional().nullable(),
  metaTitle: z.string().optional().nullable(),
  metaDescription: z.string().optional().nullable(),
});

type Ctx = { params: Promise<{ id: string }> };

/** Write JSON columns via SQL so saves work even if Prisma client is stale. */
async function setPlanJsonColumn(
  id: string,
  column: "contentBlocks" | "sectionNav",
  value: unknown
) {
  if (value === null) {
    await prisma.$executeRawUnsafe(
      `UPDATE \`plans\` SET \`${column}\` = NULL WHERE \`id\` = ?`,
      id
    );
    return;
  }
  await prisma.$executeRawUnsafe(
    `UPDATE \`plans\` SET \`${column}\` = CAST(? AS JSON) WHERE \`id\` = ?`,
    JSON.stringify(value),
    id
  );
}

function isUnknownPrismaArg(err: unknown) {
  const msg = err instanceof Error ? err.message : String(err);
  return /Unknown argument|Unknown field|does not exist/i.test(msg);
}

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

  try {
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

    const {
      isPinned,
      pinnedAt,
      slug: _slug,
      contentBlocks,
      sectionNav,
      ...rest
    } = parsed.data;
    let nextPinned = existing.isPinned;
    let nextPinnedAt = existing.pinnedAt;
    if (typeof isPinned === "boolean") {
      nextPinned = isPinned;
      if (isPinned) {
        nextPinnedAt = pinnedAt ? new Date(pinnedAt) : existing.pinnedAt || new Date();
      } else {
        nextPinnedAt = null;
      }
    }

    const baseData = {
      ...rest,
      slug,
      isPinned: nextPinned,
      pinnedAt: nextPinnedAt,
    };

    const parsedBlocks =
      contentBlocks === undefined
        ? undefined
        : contentBlocks === null
          ? null
          : parsePlanContentBlocks(contentBlocks);
    const parsedNav =
      sectionNav === undefined
        ? undefined
        : sectionNav === null
          ? null
          : parsePlanSectionNav(sectionNav);

    const jsonPatch: Prisma.PlanUpdateInput = {};
    if (parsedBlocks !== undefined) {
      jsonPatch.contentBlocks =
        parsedBlocks === null
          ? Prisma.DbNull
          : (parsedBlocks as Prisma.InputJsonValue);
    }
    if (parsedNav !== undefined) {
      jsonPatch.sectionNav =
        parsedNav === null
          ? Prisma.DbNull
          : (parsedNav as Prisma.InputJsonValue);
    }

    let plan;
    try {
      plan = await prisma.plan.update({
        where: { id },
        data: {
          ...baseData,
          ...jsonPatch,
        },
      });
    } catch (err) {
      if (!isUnknownPrismaArg(err)) throw err;
      // Stale Prisma client (missing new JSON fields) — update core fields, then SQL
      plan = await prisma.plan.update({
        where: { id },
        data: baseData,
      });
      if (parsedBlocks !== undefined) {
        await setPlanJsonColumn(id, "contentBlocks", parsedBlocks);
      }
      if (parsedNav !== undefined) {
        await setPlanJsonColumn(id, "sectionNav", parsedNav);
      }
      plan = (await prisma.plan.findUnique({ where: { id } })) || plan;
    }

    await logActivity({
      userId: auth.session.user.id,
      action: "UPDATE",
      entityType: "Plan",
      entityId: plan.id,
    });

    // Ensure response includes latest JSON even if client omit fields
    if (parsedBlocks !== undefined || parsedNav !== undefined) {
      const fresh = await prisma.plan.findUnique({ where: { id } });
      if (fresh) {
        return NextResponse.json({
          ...fresh,
          ...(parsedBlocks !== undefined ? { contentBlocks: parsedBlocks } : {}),
          ...(parsedNav !== undefined ? { sectionNav: parsedNav } : {}),
        });
      }
    }

    return NextResponse.json(plan);
  } catch (err) {
    console.error("[PATCH /api/admin/plans]", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "บันทึกไม่สำเร็จ" },
      { status: 500 }
    );
  }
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
