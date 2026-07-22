import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const location = searchParams.get("location");

  const items = await prisma.menuItem.findMany({
    where: {
      isVisible: true,
      ...(location === "HEADER" || location === "FOOTER" ? { location } : {}),
    },
    orderBy: [{ location: "asc" }, { sortOrder: "asc" }],
    select: {
      id: true,
      label: true,
      url: true,
      location: true,
      sortOrder: true,
      parentId: true,
    },
  });

  return NextResponse.json(items, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
