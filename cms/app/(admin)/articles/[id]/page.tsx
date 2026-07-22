import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { EditArticleForm } from "@/components/articles/edit-article-form";
import { StatusBadge } from "@/components/admin/status-badge";
import { Button } from "@/components/ui/button";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const article = await prisma.article.findUnique({
    where: { id },
    select: { title: true },
  });
  return { title: article ? `แก้ไข: ${article.title}` : "แก้ไขบทความ" };
}

export default async function EditArticlePage({ params }: Props) {
  const { id } = await params;
  const [article, categories] = await Promise.all([
    prisma.article.findUnique({
      where: { id },
      include: {
        coverMedia: { select: { id: true, url: true, alt: true } },
      },
    }),
    prisma.category.findMany({
      where: { type: "ARTICLE" },
      orderBy: { name: "asc" },
    }),
  ]);

  if (!article) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Button asChild variant="ghost" size="sm">
          <Link href="/articles">
            <ArrowLeft className="h-4 w-4" />
            กลับ
          </Link>
        </Button>
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-semibold text-slate-900">{article.title}</h2>
            <StatusBadge status={article.status} />
          </div>
          <p className="text-sm text-slate-500">/{article.slug}</p>
        </div>
      </div>
      <EditArticleForm article={article} categories={categories} />
    </div>
  );
}
