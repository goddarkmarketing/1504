import Link from "next/link";
import { Pencil } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { PageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { CategoriesManager } from "@/components/articles/categories-manager";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata = { title: "บทความ" };

export default async function ArticlesListPage() {
  const [articles, categories] = await Promise.all([
    prisma.article.findMany({
      orderBy: { updatedAt: "desc" },
      include: {
        category: { select: { name: true } },
        coverMedia: { select: { url: true, alt: true } },
        author: { select: { name: true } },
      },
    }),
    prisma.category.findMany({
      where: { type: "ARTICLE" },
      orderBy: { name: "asc" },
      include: { _count: { select: { articles: true } } },
    }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="บทความ"
        description="เขียนและเผยแพร่บทความประกัน"
        actionHref="/articles/new"
        actionLabel="เขียนบทความ"
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_300px]">
        <Card>
          <CardContent className="p-0">
            {articles.length === 0 ? (
              <p className="p-6 text-sm text-slate-500">ยังไม่มีบทความ</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-4 py-3 font-medium">บทความ</th>
                      <th className="px-4 py-3 font-medium">หมวด</th>
                      <th className="px-4 py-3 font-medium">สถานะ</th>
                      <th className="px-4 py-3 font-medium">อัปเดต</th>
                      <th className="px-4 py-3 font-medium" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {articles.map((article) => (
                      <tr key={article.id} className="hover:bg-slate-50/80">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="h-12 w-16 shrink-0 overflow-hidden rounded-md bg-slate-100">
                              {article.coverMedia ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={article.coverMedia.url}
                                  alt={article.coverMedia.alt || article.title}
                                  className="h-full w-full object-cover"
                                />
                              ) : null}
                            </div>
                            <div>
                              <p className="font-medium text-slate-900">{article.title}</p>
                              <p className="text-xs text-slate-500">/{article.slug}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          {article.category ? (
                            <Badge variant="muted">{article.category.name}</Badge>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={article.status} />
                        </td>
                        <td className="px-4 py-3 text-slate-500">
                          <div>{formatDate(article.updatedAt)}</div>
                          <div className="text-xs">{article.author?.name || "—"}</div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button asChild size="sm" variant="outline">
                            <Link href={`/articles/${article.id}`}>
                              <Pencil className="h-3.5 w-3.5" />
                              แก้ไข
                            </Link>
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        <CategoriesManager initialItems={categories} />
      </div>
    </div>
  );
}
