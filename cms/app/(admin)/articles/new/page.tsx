import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { logActivity } from "@/lib/activity";
import { slugify } from "@/lib/slug";

export const metadata = { title: "เพิ่มบทความ" };

export default async function NewArticlePage() {
  const session = await requireSession();

  const baseSlug = `article-${Date.now().toString(36)}`;
  let slug = slugify(baseSlug) || baseSlug;
  let n = 0;
  while (await prisma.article.findUnique({ where: { slug } })) {
    n += 1;
    slug = `${baseSlug}-${n}`;
  }

  const article = await prisma.article.create({
    data: {
      title: "บทความใหม่",
      slug,
      excerpt: "",
      body: "",
      kind: "ARTICLE",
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
    meta: { slug: article.slug, kind: "ARTICLE" },
  });

  redirect(`/articles/${article.id}`);
}
