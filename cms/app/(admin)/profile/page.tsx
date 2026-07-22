import { requireSession } from "@/lib/session";
import { formatDate } from "@/lib/utils";
import { ChangePasswordForm } from "@/components/auth/change-password-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata = { title: "โปรไฟล์" };

export default async function ProfilePage() {
  const session = await requireSession();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-slate-900">โปรไฟล์</h2>
        <p className="mt-1 text-sm text-slate-500">ข้อมูลบัญชีและความปลอดภัย</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">บัญชีของคุณ</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <div>
            <p className="text-xs text-slate-500">ชื่อ</p>
            <p className="text-sm font-medium">{session.user.name}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">อีเมล</p>
            <p className="text-sm font-medium">{session.user.email}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">สิทธิ์</p>
            <Badge className="mt-1">{session.user.role}</Badge>
          </div>
          <div>
            <p className="text-xs text-slate-500">เซสชัน</p>
            <p className="text-sm font-medium">{formatDate(new Date())}</p>
          </div>
        </CardContent>
      </Card>

      <ChangePasswordForm />
    </div>
  );
}
