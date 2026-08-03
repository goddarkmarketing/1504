import Link from "next/link";
import { Suspense } from "react";
import { Pencil, Pin } from "lucide-react";
import { Prisma, PublishStatus, type ArticleKind } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { PageHeader } from "@/components/admin/page-header";
import { PublishStatusSelect } from "@/components/admin/publish-status-select";
import { ContentFilters } from "@/components/articles/content-filters";
import { DeleteArticleButton } from "@/components/articles/delete-article-button";
import { PinArticleButton } from "@/components/articles/pin-article-button";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

type Props = {
  kind: ArticleKind;
  title: string;
  description: string;
  actionHref: string;
  actionLabel: string;
  editBasePath: string;
  categoriesHref: string;
  visualHref: string;
  visualLabel: string;
  itemLabel: string;
  searchPlaceholder: string;
  searchParams: Promise<{ q?: string; category?: string; status?: string }>;
};

export async function ContentListPage({
  kind,
  title,
  description,
  actionHref,
  actionLabel,
  editBasePath,
  categoriesHref,
  visualHref,
  visualLabel,
  itemLabel,
  searchPlaceholder,
  searchParams,
}: Props) {
  const sp = await searchParams;
  const q = (sp.q || "").trim();
  const category = (sp.category || "").trim();
  const statusRaw = (sp.status || "").trim().toUpperCase();
  const status =
    statusRaw === "DRAFT" || statusRaw === "PUBLISHED"
      ? (statusRaw as PublishStatus)
      : undefined;

  const categoryType = kind === "NEWS" ? "NEWS" : "ARTICLE";

  const where: Prisma.ArticleWhereInput = {
    kind,
    ...(status ? { status } : {}),
    ...(category ? { category: { slug: category } } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q } },
            { slug: { contains: q } },
            { excerpt: { contains: q } },
          ],
        }
      : {}),
  };

  const [items, categories] = await Promise.all([
    prisma.article.findMany({
      where,
      orderBy: [
        { isPinned: "desc" },
        { pinnedAt: "desc" },
        { updatedAt: "desc" },
      ],
      include: {
        category: { select: { name: true } },
        coverMedia: { select: { url: true, alt: true } },
        author: { select: { name: true } },
      },
    }),
    prisma.category.findMany({
      where: { type: categoryType },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        description={description}
        actionHref={actionHref}
        actionLabel={actionLabel}
      />
      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline" size="sm">
          <Link href={visualHref}>{visualLabel}</Link>
        </Button>
        <Button asChild variant="outline" size="sm">
          <Link href={categoriesHref}>จัดการหมวดหมู่</Link>
        </Button>
      </div>

      <Suspense
        fallback={
          <div className="h-14 animate-pulse rounded-xl border border-slate-200 bg-slate-50" />
        }
      >
        <ContentFilters
          categories={categories.map((c) => ({
            value: c.slug,
            label: c.name,
          }))}
          q={q}
          category={category}
          status={status || ""}
          searchPlaceholder={searchPlaceholder}
        />
      </Suspense>

      <Card>
        <CardContent className="p-0">
          {items.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">
              {q || category || status
                ? `ไม่พบ${itemLabel}ที่ตรงกับตัวกรอง`
                : `ยังไม่มี${itemLabel} — กด${actionLabel}เพื่อเริ่มต้น`}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-medium">{itemLabel}</th>
                    <th className="px-4 py-3 font-medium">หมวด</th>
                    <th className="px-4 py-3 font-medium">สถานะ</th>
                    <th className="px-4 py-3 font-medium">อัปเดต</th>
                    <th className="px-4 py-3 font-medium" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-16 shrink-0 overflow-hidden rounded-md bg-slate-100">
                            {item.coverMedia ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={item.coverMedia.url}
                                alt={item.coverMedia.alt || item.title}
                                className="h-full w-full object-cover"
                              />
                            ) : null}
                          </div>
                          <div>
                            <p className="flex flex-wrap items-center gap-1.5 font-medium text-slate-900">
                              {item.isPinned ? (
                                <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                                  <Pin className="h-3 w-3" />
                                  ปักหมุด
                                </span>
                              ) : null}
                              {item.title}
                            </p>
                            <p className="text-xs text-slate-500">/{item.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {item.category ? (
                          <Badge variant="muted">{item.category.name}</Badge>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <PublishStatusSelect
                          resource="articles"
                          id={item.id}
                          status={item.status}
                        />
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        <div>{formatDate(item.updatedAt)}</div>
                        <div className="text-xs">{item.author?.name || "—"}</div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <PinArticleButton
                            articleId={item.id}
                            isPinned={item.isPinned}
                            label={itemLabel}
                          />
                          <Button asChild size="sm" variant="outline">
                            <Link href={`${editBasePath}/${item.id}`}>
                              <Pencil className="h-3.5 w-3.5" />
                              แก้ไข
                            </Link>
                          </Button>
                          <DeleteArticleButton
                            articleId={item.id}
                            articleTitle={item.title}
                            label={itemLabel}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
