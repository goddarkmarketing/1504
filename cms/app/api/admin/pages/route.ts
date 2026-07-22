import { NextResponse } from "next/server";
import { z } from "zod";
import { PublishStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireApiSession } from "@/lib/api-auth";
import { logActivity } from "@/lib/activity";
import { slugify } from "@/lib/slug";

const createSchema = z.object({
  title: z.string().min(1),
  slug: z.string().optional(),
  status: z.nativeEnum(PublishStatus).optional(),
  seoTitle: z.string().optional().nullable(),
  seoDescription: z.string().optional().nullable(),
});

export async function GET() {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;

  const pages = await prisma.page.findMany({
    orderBy: { updatedAt: "desc" },
    include: {
      _count: { select: { sections: true } },
      updatedBy: { select: { name: true } },
    },
  });

  return NextResponse.json(pages);
}

export async function POST(req: Request) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;

  const parsed = createSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "ข้อมูลไม่ถูกต้อง" }, { status: 400 });
  }

  const slug = slugify(parsed.data.slug || parsed.data.title);
  if (!slug) {
    return NextResponse.json({ error: "slug ไม่ถูกต้อง" }, { status: 400 });
  }

  const exists = await prisma.page.findUnique({ where: { slug } });
  if (exists) {
    return NextResponse.json({ error: "slug นี้ถูกใช้แล้ว" }, { status: 409 });
  }

  const page = await prisma.page.create({
    data: {
      title: parsed.data.title,
      slug,
      status: parsed.data.status || "DRAFT",
      seoTitle: parsed.data.seoTitle || null,
      seoDescription: parsed.data.seoDescription || null,
      createdById: auth.session.user.id,
      updatedById: auth.session.user.id,
    },
  });

  await logActivity({
    userId: auth.session.user.id,
    action: "CREATE",
    entityType: "Page",
    entityId: page.id,
    meta: { slug: page.slug },
  });

  return NextResponse.json(page, { status: 201 });
}
