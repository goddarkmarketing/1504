import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/api-auth";

type Ctx = { params: Promise<{ slug: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;

  const { slug } = await ctx.params;
  const page = await prisma.page.findFirst({
    where: { slug },
    include: {
      sections: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!page) {
    return NextResponse.json({ error: "ไม่พบหน้า" }, { status: 404 });
  }

  return NextResponse.json(page);
}
