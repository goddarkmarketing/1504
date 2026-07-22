import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const settings = await prisma.siteSetting.findMany({
    orderBy: { key: "asc" },
    select: { key: true, value: true },
  });

  const map = Object.fromEntries(settings.map((s) => [s.key, s.value]));

  return NextResponse.json(map, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
