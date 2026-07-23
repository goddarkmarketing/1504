import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { logActivity } from "@/lib/activity";
import { slugify } from "@/lib/slug";

export const metadata = { title: "เพิ่มแผนประกัน" };

/** สร้างฉบับร่างแล้วเปิด Visual Editor ทันที */
export default async function NewPlanPage() {
  const session = await requireSession();

  const baseSlug = `plan-${Date.now().toString(36)}`;
  let slug = slugify(baseSlug) || baseSlug;
  let n = 0;
  while (await prisma.plan.findUnique({ where: { slug } })) {
    n += 1;
    slug = `${baseSlug}-${n}`;
  }

  const last = await prisma.plan.findFirst({
    where: { group: "LIFE" },
    orderBy: { sortOrder: "desc" },
  });

  const defaultCat =
    (await prisma.category.findFirst({
      where: { type: "PLAN", group: "LIFE" },
      orderBy: { name: "asc" },
    })) ||
    (await prisma.category.findFirst({ where: { type: "PLAN" } }));

  const plan = await prisma.plan.create({
    data: {
      title: "แผนประกันใหม่",
      slug,
      excerpt: "",
      group: defaultCat?.group || "LIFE",
      categoryKey: defaultCat?.slug || "life",
      tagLabel: "",
      tagColor: "#0B2E59",
      pageUrl: "plan-detail.html",
      status: "DRAFT",
      sortOrder: (last?.sortOrder ?? -1) + 1,
      isVisible: true,
    },
  });

  await logActivity({
    userId: session.user.id,
    action: "CREATE",
    entityType: "Plan",
    entityId: plan.id,
    meta: { slug: plan.slug },
  });

  redirect(`/plans/${plan.id}`);
}
