"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function InstallForm() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [installed, setInstalled] = useState(false);
  const [loading, setLoading] = useState(false);

  const [dbHost, setDbHost] = useState("localhost");
  const [dbPort, setDbPort] = useState("3306");
  const [dbName, setDbName] = useState("");
  const [dbUser, setDbUser] = useState("");
  const [dbPassword, setDbPassword] = useState("");
  const [siteUrl, setSiteUrl] = useState("https://cms.kaewealthcenter.com");
  const [publicSiteUrl, setPublicSiteUrl] = useState("https://kaewealthcenter.com");
  const [adminEmail, setAdminEmail] = useState("admin@kaewealthcenter.com");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminName, setAdminName] = useState("KAE Admin");
  const [errorDetail, setErrorDetail] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setSiteUrl(window.location.origin);
    }
    fetch("/api/install")
      .then((r) => r.json())
      .then((d) => {
        setInstalled(Boolean(d.installed));
        if (d.installed) {
          toast.message("ติดตั้งไปแล้ว");
        }
      })
      .finally(() => setChecking(false));
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrorDetail("");
    const res = await fetch("/api/install", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        dbHost,
        dbPort,
        dbName,
        dbUser,
        dbPassword,
        siteUrl,
        publicSiteUrl,
        adminEmail,
        adminPassword,
        adminName,
      }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) {
      toast.error(data.error || "ติดตั้งไม่สำเร็จ");
      if (data.detail) setErrorDetail(String(data.detail));
      return;
    }
    toast.success(data.message || "ติดตั้งสำเร็จ");
    setInstalled(true);
    setTimeout(() => router.push("/login"), 1500);
  }

  if (checking) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-slate-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        กำลังตรวจสอบสถานะ...
      </div>
    );
  }

  if (installed) {
    return (
      <Card className="mx-auto max-w-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
            ติดตั้งเรียบร้อยแล้ว
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-slate-600">
          <p>
            ระบบพร้อมใช้งานแล้ว หากเพิ่งติดตั้ง ให้ Restart แอป Node.js ใน Plesk
            หนึ่งครั้ง แล้วเข้าสู่ระบบ
          </p>
          <Button type="button" onClick={() => router.push("/login")}>
            ไปหน้า Login
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mx-auto w-full max-w-xl shadow-lg">
      <CardHeader>
        <CardTitle className="text-base">ติดตั้ง KAE CMS</CardTitle>
        <p className="text-sm text-slate-500">
          สร้าง Database + User ใน cPanel/Plesk ก่อน แล้วใส่ค่าตรงนี้ (ห้ามใช้ root)
        </p>
        <p className="rounded-md bg-slate-50 px-3 py-2 text-xs text-slate-500">
          CMS URL = โดเมนหลังบ้าน · Public Site URL = เว็บหลักที่ลูกค้าเปิด
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>DB Host</Label>
              <Input value={dbHost} onChange={(e) => setDbHost(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label>DB Port</Label>
              <Input value={dbPort} onChange={(e) => setDbPort(e.target.value)} required />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>ชื่อฐานข้อมูล</Label>
            <Input
              value={dbName}
              onChange={(e) => setDbName(e.target.value)}
              placeholder="kaeweal_cms"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label>DB Username (ห้าม root)</Label>
            <Input
              value={dbUser}
              onChange={(e) => setDbUser(e.target.value)}
              placeholder="kaeweal_user"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label>DB Password</Label>
            <Input
              type="password"
              value={dbPassword}
              onChange={(e) => setDbPassword(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label>CMS URL (โดเมนหลังบ้าน)</Label>
            <Input
              value={siteUrl}
              onChange={(e) => setSiteUrl(e.target.value)}
              placeholder="https://cms.kaewealthcenter.com"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label>Public Site URL (เว็บหลัก)</Label>
            <Input
              value={publicSiteUrl}
              onChange={(e) => setPublicSiteUrl(e.target.value)}
              placeholder="https://kaewealthcenter.com"
              required
            />
          </div>

          <div className="border-t border-slate-100 pt-4">
            <p className="mb-3 text-sm font-medium text-slate-800">บัญชีแอดมิน</p>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label>ชื่อแอดมิน</Label>
                <Input value={adminName} onChange={(e) => setAdminName(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Admin Email</Label>
                <Input
                  type="email"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Admin Password</Label>
                <Input
                  type="password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  minLength={6}
                  required
                />
              </div>
            </div>
          </div>

          {errorDetail ? (
            <pre className="max-h-40 overflow-auto rounded-md bg-rose-50 p-3 text-[11px] text-rose-700">
              {errorDetail}
            </pre>
          ) : null}

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                กำลังติดตั้ง... (รอได้ 1-2 นาที)
              </>
            ) : (
              "ติดตั้งระบบ"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
