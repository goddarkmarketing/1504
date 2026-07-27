import {
  FileText,
  Newspaper,
  Image as ImageIcon,
  Users,
  Activity,
  Eye,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata = { title: "แดชบอร์ด" };

export default async function DashboardPage() {
  const [pages, articles, media, users, plans, publishedArticles, recentLogs] =
    await Promise.all([
      prisma.page.count(),
      prisma.article.count(),
      prisma.media.count(),
      prisma.user.count(),
      prisma.plan.count(),
      prisma.article.count({ where: { status: "PUBLISHED" } }),
      prisma.activityLog.findMany({
        take: 8,
        orderBy: { createdAt: "desc" },
        include: { user: { select: { name: true, email: true } } },
      }),
    ]);

  const stats = [
    { label: "หน้าเว็บ", value: pages, icon: FileText, hint: "Pages ทั้งหมด" },
    { label: "แผนประกัน", value: plans, icon: ImageIcon, hint: `${media} ไฟล์สื่อ` },
    { label: "บทความ", value: articles, icon: Newspaper, hint: `${publishedArticles} เผยแพร่แล้ว` },
    { label: "ผู้ใช้", value: users, icon: Users, hint: "บัญชีในระบบ" },
  ];

  return (
    <div className="space-y-6" data-feedback-id="dashboard-summary">
      <div>
        <h2 className="text-2xl font-semibold text-slate-900">แดชบอร์ด</h2>
        <p className="mt-1 text-sm text-slate-500">
          ภาพรวมระบบจัดการเนื้อหา KAE Wealth & Insurance Center
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">
                  {stat.label}
                </CardTitle>
                <div className="rounded-lg bg-navy/10 p-2 text-navy">
                  <Icon className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-semibold text-slate-900">{stat.value}</div>
                <p className="mt-1 text-xs text-slate-500">{stat.hint}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center gap-2">
            <Activity className="h-4 w-4 text-navy" />
            <CardTitle className="text-base">กิจกรรมล่าสุด</CardTitle>
          </CardHeader>
          <CardContent>
            {recentLogs.length === 0 ? (
              <p className="text-sm text-slate-500">ยังไม่มีบันทึกกิจกรรม</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {recentLogs.map((log) => (
                  <li key={log.id} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {log.action}
                        <span className="font-normal text-slate-500"> · {log.entityType}</span>
                      </p>
                      <p className="text-xs text-slate-500">
                        {log.user?.name || log.user?.email || "ระบบ"}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs text-slate-400">
                      {formatDate(log.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <Eye className="h-4 w-4 text-navy" />
            <CardTitle className="text-base">สถานะระบบ</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">ฐานข้อมูล</span>
              <Badge variant="success">เชื่อมต่อแล้ว</Badge>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">บทความเผยแพร่</span>
              <Badge>{publishedArticles}</Badge>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Phase</span>
              <Badge variant="muted">Plans CRUD</Badge>
            </div>
            <p className="pt-2 text-xs leading-relaxed text-slate-500">
              จัดการแผนประกันตรงกับหน้าเว็บได้แล้ว — เพิ่ม แก้ไข ลบ และเผยแพร่
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
