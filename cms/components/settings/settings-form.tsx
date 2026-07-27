"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function asString(value: unknown) {
  if (typeof value === "string") return value;
  if (value == null) return "";
  return JSON.stringify(value);
}

function asBool(value: unknown, fallback = true) {
  if (value === true || value === "true" || value === 1 || value === "1") return true;
  if (value === false || value === "false" || value === 0 || value === "0") return false;
  return fallback;
}

export function SettingsForm({
  initial,
}: {
  initial: Record<string, unknown>;
}) {
  const router = useRouter();
  const [siteName, setSiteName] = useState(
    asString(initial.site_name) || "KAE Wealth & Insurance Center"
  );
  const [siteUrl, setSiteUrl] = useState(asString(initial.site_url) || "");
  const [lineUrl, setLineUrl] = useState(asString(initial.line_url) || "");
  const [facebookUrl, setFacebookUrl] = useState(
    asString(initial.facebook_url) || ""
  );
  const [footerText, setFooterText] = useState(
    asString(initial.footer_text) || ""
  );
  const [feedbackEnabled, setFeedbackEnabled] = useState(
    asBool(initial.feedback_enabled, true)
  );
  const [feedbackPassword, setFeedbackPassword] = useState(
    asString(initial.feedback_password)
  );
  const [feedbackAccessToken, setFeedbackAccessToken] = useState(
    asString(initial.feedback_access_token)
  );
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: [
          { key: "site_name", value: siteName },
          { key: "site_url", value: siteUrl },
          { key: "line_url", value: lineUrl },
          { key: "facebook_url", value: facebookUrl },
          { key: "footer_text", value: footerText },
          { key: "feedback_enabled", value: feedbackEnabled },
          { key: "feedback_password", value: feedbackPassword },
          { key: "feedback_access_token", value: feedbackAccessToken },
        ],
      }),
    });
    setLoading(false);
    if (!res.ok) {
      toast.error("บันทึกตั้งค่าไม่สำเร็จ");
      return;
    }
    toast.success("บันทึกตั้งค่าแล้ว");
    router.refresh();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">ตั้งค่าเว็บไซต์</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-4">
              <p className="text-sm font-medium text-slate-900">ข้อมูลเว็บไซต์</p>
              <div className="space-y-2">
                <Label>ชื่อเว็บไซต์</Label>
                <Input
                  value={siteName}
                  onChange={(e) => setSiteName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>URL เว็บไซต์สาธารณะ</Label>
                <Input
                  value={siteUrl}
                  onChange={(e) => setSiteUrl(e.target.value)}
                  placeholder="https://..."
                />
              </div>
              <div className="space-y-2">
                <Label>ข้อความ Footer</Label>
                <Textarea
                  value={footerText}
                  onChange={(e) => setFooterText(e.target.value)}
                  className="min-h-[7.5rem]"
                />
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-sm font-medium text-slate-900">โซเชียลมีเดีย</p>
              <div className="space-y-2">
                <Label>LINE URL</Label>
                <Input
                  value={lineUrl}
                  onChange={(e) => setLineUrl(e.target.value)}
                  placeholder="https://line.me/..."
                />
              </div>
              <div className="space-y-2">
                <Label>Facebook URL</Label>
                <Input
                  value={facebookUrl}
                  onChange={(e) => setFacebookUrl(e.target.value)}
                  placeholder="https://facebook.com/..."
                />
              </div>
            </div>
          </div>

          <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
            <p className="text-sm font-medium text-slate-900">Website Feedback (ตรวจงาน)</p>
            <p className="text-xs text-slate-500">
              ลิงก์ตัวอย่าง: <code className="rounded bg-white px-1">?feedback=1&amp;token=...</code>
            </p>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={feedbackEnabled}
                onChange={(e) => setFeedbackEnabled(e.target.checked)}
              />
              เปิดใช้งานโหมดแจ้งแก้ไข
            </label>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>รหัสผ่านหน้าตรวจงาน</Label>
                <Input
                  type="password"
                  value={feedbackPassword}
                  onChange={(e) => setFeedbackPassword(e.target.value)}
                  placeholder="เว้นว่างได้ถ้าใช้เฉพาะโทเคน"
                  autoComplete="new-password"
                />
              </div>
              <div className="space-y-2">
                <Label>Access Token ในลิงก์</Label>
                <Input
                  value={feedbackAccessToken}
                  onChange={(e) => setFeedbackAccessToken(e.target.value)}
                  placeholder="เช่น review-2026"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end border-t border-slate-100 pt-4">
            <Button type="submit" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              บันทึกตั้งค่า
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
