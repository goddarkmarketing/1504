import { NextResponse } from "next/server";
import { PlanGroup } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const group = searchParams.get("group");
  const category = searchParams.get("category");

  const plans = await prisma.plan.findMany({
    where: {
      status: "PUBLISHED",
      isVisible: true,
      ...(group === "LIFE" || group === "NONLIFE"
        ? { group: group as PlanGroup }
        : {}),
      ...(category ? { categoryKey: category } : {}),
    },
    orderBy: [
      { isPinned: "desc" },
      { pinnedAt: "desc" },
      { group: "asc" },
      { sortOrder: "asc" },
    ],
    select: {
      id: true,
      slug: true,
      title: true,
      excerpt: true,
      group: true,
      categoryKey: true,
      tagLabel: true,
      tagColor: true,
      pageUrl: true,
      imageUrl: true,
      consultType: true,
      sortOrder: true,
      isPinned: true,
      pinnedAt: true,
      stats: true,
      highlights: true,
      planInfo: true,
      suitable: true,
      faq: true,
      overviewBody: true,
      contentBlocks: true,
      sectionNav: true,
      metaTitle: true,
      metaDescription: true,
    },
  });

  return NextResponse.json(plans, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "private, no-cache, must-revalidate",
    },
  });
}
