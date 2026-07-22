import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function ComingSoon({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-slate-900">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">กำลังพัฒนา</CardTitle>
          <CardDescription>
            หน้านี้จะพร้อมใช้งานใน Phase ถัดไปของ KAE CMS
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-slate-600">
            ขณะนี้โครงสร้างเมนูและสิทธิ์เข้าถึงพร้อมแล้ว — รอเชื่อม CRUD และ Public API
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
