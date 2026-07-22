"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { ContactInfo } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function ContactsManager({ initialItems }: { initialItems: ContactInfo[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [key, setKey] = useState("");
  const [label, setLabel] = useState("");
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);

  async function createItem(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/admin/contacts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, label, value, isPublic: true }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      toast.error(data.error || "เพิ่มไม่สำเร็จ");
      return;
    }
    setItems((prev) => [...prev, data].sort((a, b) => a.key.localeCompare(b.key)));
    setKey("");
    setLabel("");
    setValue("");
    toast.success("เพิ่มข้อมูลติดต่อแล้ว");
    router.refresh();
  }

  async function saveItem(item: ContactInfo) {
    const res = await fetch(`/api/admin/contacts/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        key: item.key,
        label: item.label,
        value: item.value,
        isPublic: item.isPublic,
      }),
    });
    if (!res.ok) {
      const data = await res.json();
      toast.error(data.error || "บันทึกไม่สำเร็จ");
      return;
    }
    toast.success("บันทึกแล้ว");
    router.refresh();
  }

  async function removeItem(id: string) {
    if (!confirm("ลบรายการนี้?")) return;
    const res = await fetch(`/api/admin/contacts/${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("ลบไม่สำเร็จ");
      return;
    }
    setItems((prev) => prev.filter((i) => i.id !== id));
    toast.success("ลบแล้ว");
    router.refresh();
  }

  function patch(id: string, data: Partial<ContactInfo>) {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...data } : i)));
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">เพิ่มข้อมูลติดต่อ</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={createItem} className="space-y-3">
            <div className="space-y-2">
              <Label>Key</Label>
              <Input value={key} onChange={(e) => setKey(e.target.value)} placeholder="phone" required />
            </div>
            <div className="space-y-2">
              <Label>ป้ายชื่อ</Label>
              <Input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="โทรศัพท์" />
            </div>
            <div className="space-y-2">
              <Label>ค่า</Label>
              <Input value={value} onChange={(e) => setValue(e.target.value)} required />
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
          <CardTitle className="text-base">รายการ ({items.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {items.length === 0 && <p className="text-sm text-slate-500">ยังไม่มีข้อมูล</p>}
          {items.map((item) => (
            <div key={item.id} className="rounded-lg border border-slate-200 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="muted">{item.key}</Badge>
                <label className="flex items-center gap-2 text-xs text-slate-600">
                  <input
                    type="checkbox"
                    checked={item.isPublic}
                    onChange={(e) => patch(item.id, { isPublic: e.target.checked })}
                  />
                  แสดงสาธารณะ
                </label>
              </div>
              <Input
                value={item.label || ""}
                onChange={(e) => patch(item.id, { label: e.target.value })}
                placeholder="ป้ายชื่อ"
              />
              <Input
                value={item.value}
                onChange={(e) => patch(item.id, { value: e.target.value })}
              />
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
