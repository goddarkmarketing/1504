"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { MenuItem, MenuLocation } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { menuLocationOptions } from "@/lib/constants";

export function MenusManager({ initialItems }: { initialItems: MenuItem[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [label, setLabel] = useState("");
  const [url, setUrl] = useState("");
  const [location, setLocation] = useState<MenuLocation>("HEADER");
  const [loading, setLoading] = useState(false);

  async function createItem(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/admin/menus", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ label, url, location }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      toast.error(data.error || "เพิ่มไม่สำเร็จ");
      return;
    }
    setItems((prev) => [...prev, data]);
    setLabel("");
    setUrl("");
    toast.success("เพิ่มเมนูแล้ว");
    router.refresh();
  }

  async function saveItem(item: MenuItem) {
    const res = await fetch(`/api/admin/menus/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        label: item.label,
        url: item.url,
        location: item.location,
        sortOrder: item.sortOrder,
        isVisible: item.isVisible,
      }),
    });
    if (!res.ok) {
      toast.error("บันทึกไม่สำเร็จ");
      return;
    }
    toast.success("บันทึกแล้ว");
    router.refresh();
  }

  async function removeItem(id: string) {
    if (!confirm("ลบเมนูนี้?")) return;
    const res = await fetch(`/api/admin/menus/${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("ลบไม่สำเร็จ");
      return;
    }
    setItems((prev) => prev.filter((i) => i.id !== id));
    toast.success("ลบแล้ว");
    router.refresh();
  }

  function patch(id: string, data: Partial<MenuItem>) {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...data } : i)));
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">เพิ่มเมนู</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={createItem} className="space-y-3">
            <div className="space-y-2">
              <Label>ชื่อเมนู</Label>
              <Input value={label} onChange={(e) => setLabel(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>URL</Label>
              <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="/services.html" required />
            </div>
            <div className="space-y-2">
              <Label>ตำแหน่ง</Label>
              <Select
                value={location}
                onChange={(e) => setLocation(e.target.value as MenuLocation)}
              >
                {menuLocationOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </Select>
            </div>
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              เพิ่ม
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">รายการเมนู ({items.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {items.map((item) => (
            <div key={item.id} className="rounded-lg border border-slate-200 p-4 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge>{item.location}</Badge>
                {!item.isVisible && <Badge variant="warning">ซ่อน</Badge>}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  value={item.label}
                  onChange={(e) => patch(item.id, { label: e.target.value })}
                />
                <Input
                  value={item.url}
                  onChange={(e) => patch(item.id, { url: e.target.value })}
                />
                <Select
                  value={item.location}
                  onChange={(e) => patch(item.id, { location: e.target.value as MenuLocation })}
                >
                  {menuLocationOptions.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </Select>
                <Input
                  type="number"
                  value={item.sortOrder}
                  onChange={(e) => patch(item.id, { sortOrder: Number(e.target.value) })}
                />
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-600">
                <input
                  type="checkbox"
                  checked={item.isVisible}
                  onChange={(e) => patch(item.id, { isVisible: e.target.checked })}
                />
                แสดงเมนู
              </label>
              <div className="flex gap-2">
                <Button type="button" size="sm" onClick={() => saveItem(item)}>
                  บันทึก
                </Button>
                <Button type="button" size="sm" variant="danger" onClick={() => removeItem(item.id)}>
                  <Trash2 className="h-3.5 w-3.5" />
                  ลบ
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
