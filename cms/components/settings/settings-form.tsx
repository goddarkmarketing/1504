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
