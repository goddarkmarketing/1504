import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { logActivity } from "@/lib/activity";
import { slugify } from "@/lib/slug";

export const metadata = { title: "เพิ่มข่าวสาร" };

export default async function NewNewsPage() {
  const session = await requireSession();

  const baseSlug = `news-${Date.now().toString(36)}`;
  let slug = slugify(baseSlug) || baseSlug;
  let n = 0;
  while (await prisma.article.findUnique({ where: { slug } })) {
    n += 1;
    slug = `${baseSlug}-${n}`;
  }

  const article = await prisma.article.create({
    data: {
      title: "ข่าวสารใหม่",
      slug,
      excerpt: "",
      body: "",
      kind: "NEWS",
      status: "DRAFT",
      authorId: session.user.id,
      updatedById: session.user.id,
    },
  });

  await logActivity({
    userId: session.user.id,
    action: "CREATE",
    entityType: "Article",
    entityId: article.id,
    meta: { slug: article.slug, kind: "NEWS" },
  });

  redirect(`/news/${article.id}`);
}
