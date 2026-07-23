import Link from "next/link";
import { Pencil } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { PageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata = { title: "หน้าเว็บ" };

export default async function PagesListPage() {
  const pages = await prisma.page.findMany({
    orderBy: { updatedAt: "desc" },
    include: {
      _count: { select: { sections: true } },
      updatedBy: { select: { name: true } },
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="หน้าเว็บ"
        description="จัดการหน้าที่แสดงบนเว็บไซต์ เช่น หน้าแรกและหน้าต่างๆ"
        actionHref="/pages/new"
        actionLabel="สร้างหน้า"
      />

      <Card>
        <CardContent className="p-0">
          {pages.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">ยังไม่มีหน้าเว็บ</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-medium">ชื่อ</th>
                    <th className="px-4 py-3 font-medium">Slug</th>
                    <th className="px-4 py-3 font-medium">สถานะ</th>
                    <th className="px-4 py-3 font-medium">Sections</th>
                    <th className="px-4 py-3 font-medium">อัปเดต</th>
                    <th className="px-4 py-3 font-medium" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pages.map((page) => (
                    <tr key={page.id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3 font-medium text-slate-900">{page.title}</td>
                      <td className="px-4 py-3 text-slate-500">{page.slug}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={page.status} />
                      </td>
                      <td className="px-4 py-3">{page._count.sections}</td>
                      <td className="px-4 py-3 text-slate-500">
                        <div>{formatDate(page.updatedAt)}</div>
                        <div className="text-xs">{page.updatedBy?.name || "—"}</div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <Button asChild size="sm" variant="secondary">
                            <Link href={`/pages/preview/${page.slug}`}>แก้ไขแบบ Visual</Link>
                          </Button>
                          <Button asChild size="sm" variant="outline">
                            <Link href={`/pages/${page.id}`}>
                              <Pencil className="h-3.5 w-3.5" />
                              ตั้งค่า
                            </Link>
                          </Button>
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
