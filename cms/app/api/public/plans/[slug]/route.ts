import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type Ctx = { params: Promise<{ slug: string }> };

export async function GET(req: Request, ctx: Ctx) {
  const { slug } = await ctx.params;
  const { searchParams } = new URL(req.url);
  const preview = searchParams.get("cms_preview") === "1";

  const plan = await prisma.plan.findFirst({
    where: {
      OR: [{ slug }, { pageUrl: slug }, { pageUrl: `${slug}.html` }],
      ...(preview
        ? {}
        : { status: "PUBLISHED", isVisible: true }),
    },
  });

  if (!plan) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(plan, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "private, no-cache, must-revalidate",
    },
  });
}
