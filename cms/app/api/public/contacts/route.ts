import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const items = await prisma.contactInfo.findMany({
    where: { isPublic: true },
    orderBy: { key: "asc" },
    select: { key: true, label: true, value: true },
  });

  return NextResponse.json(items, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
