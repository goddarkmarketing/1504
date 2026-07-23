import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const typeRaw = (searchParams.get("type") || "ARTICLE").toUpperCase();
  const type = typeRaw === "NEWS" ? "NEWS" : "ARTICLE";

  const items = await prisma.category.findMany({
    where: { type },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      _count: {
        select: {
          articles: {
            where: {
              status: "PUBLISHED",
              kind: type === "NEWS" ? "NEWS" : "ARTICLE",
            },
          },
        },
      },
    },
  });

  return NextResponse.json(items, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
