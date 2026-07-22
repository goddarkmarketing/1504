import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { PageHeader } from "@/components/admin/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata = { title: "เนื้อหา" };

export default async function ContentPage() {
  const sections = await prisma.section.findMany({
    orderBy: [{ page: { title: "asc" } }, { sortOrder: "asc" }],
    include: {
      page: { select: { id: true, title: true, slug: true, status: true } },
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="เนื้อหา"
        description="ดูภาพรวมเนื้อหาทุกหน้า และไปแก้ไขได้จากที่นี่"
      />
      <Card>
        <CardContent className="p-0">
          {sections.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">ยังไม่มีเนื้อหา</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-medium">หน้า</th>
                    <th className="px-4 py-3 font-medium">ประเภท</th>
                    <th className="px-4 py-3 font-medium">หัวข้อ</th>
                    <th className="px-4 py-3 font-medium">ลำดับ</th>
                    <th className="px-4 py-3 font-medium">สถานะ</th>
                    <th className="px-4 py-3 font-medium">อัปเดต</th>
                    <th className="px-4 py-3 font-medium" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sections.map((section) => (
                    <tr key={section.id}>
                      <td className="px-4 py-3">
                        <div className="font-medium">{section.page.title}</div>
                        <div className="text-xs text-slate-500">/{section.page.slug}</div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="muted">{section.type}</Badge>
                      </td>
                      <td className="px-4 py-3">{section.title || "—"}</td>
                      <td className="px-4 py-3">{section.sortOrder}</td>
                      <td className="px-4 py-3">
                        {section.isVisible ? (
                          <Badge variant="success">แสดง</Badge>
                        ) : (
                          <Badge variant="warning">ซ่อน</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-500">{formatDate(section.updatedAt)}</td>
                      <td className="px-4 py-3 text-right">
                        <Button asChild size="sm" variant="outline">
                          <Link href={`/pages/${section.page.id}`}>แก้ไข</Link>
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
    </div>
  );
}
