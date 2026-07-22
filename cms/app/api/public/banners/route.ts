import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const pageSlug = searchParams.get("pageSlug");

  const items = await prisma.banner.findMany({
    where: {
      isActive: true,
      ...(pageSlug ? { pageSlug } : {}),
    },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      title: true,
      linkUrl: true,
      pageSlug: true,
      sortOrder: true,
      mediaId: true,
    },
  });

  const mediaIds = items.map((i) => i.mediaId).filter(Boolean) as string[];
  const media = mediaIds.length
    ? await prisma.media.findMany({
        where: { id: { in: mediaIds } },
        select: { id: true, url: true, alt: true },
      })
    : [];
  const mediaMap = Object.fromEntries(media.map((m) => [m.id, m]));

  const payload = items.map((item) => ({
    ...item,
    media: item.mediaId ? mediaMap[item.mediaId] || null : null,
  }));

  return NextResponse.json(payload, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
