"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { ContactInfo } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDate } from "@/lib/utils";

type Props = {
  initialItems: ContactInfo[];
};

export function ContactsManager({ initialItems }: Props) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);

  const [addOpen, setAddOpen] = useState(false);
  const [key, setKey] = useState("");
  const [label, setLabel] = useState("");
  const [value, setValue] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [loading, setLoading] = useState(false);

  const [editItem, setEditItem] = useState<ContactInfo | null>(null);
  const [editKey, setEditKey] = useState("");
  const [editLabel, setEditLabel] = useState("");
  const [editValue, setEditValue] = useState("");
  const [editPublic, setEditPublic] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  function openAdd() {
    setKey("");
    setLabel("");
    setValue("");
    setIsPublic(true);
    setAddOpen(true);
  }

  function closeAdd() {
    setAddOpen(false);
    setLoading(false);
  }

  function openEdit(item: ContactInfo) {
    setEditItem(item);
    setEditKey(item.key);
    setEditLabel(item.label || "");
    setEditValue(item.value);
    setEditPublic(item.isPublic);
  }

  function closeEdit() {
    setEditItem(null);
    setSaving(false);
  }

  async function createItem(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/admin/contacts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        key: key.trim(),
        label: label.trim() || null,
        value: value.trim(),
        isPublic,
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      toast.error(data.error || "เพิ่มไม่สำเร็จ");
      return;
    }
    setItems((prev) =>
      [...prev, data].sort((a, b) => a.key.localeCompare(b.key, "th"))
    );
    toast.success("เพิ่มข้อมูลติดต่อแล้ว");
    closeAdd();
    router.refresh();
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editItem) return;
    setSaving(true);
    const res = await fetch(`/api/admin/contacts/${editItem.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        key: editKey.trim(),
        label: editLabel.trim() || null,
        value: editValue.trim(),
        isPublic: editPublic,
      }),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      toast.error(data.error || "บันทึกไม่สำเร็จ");
      return;
    }
    setItems((prev) =>
      prev
        .map((i) => (i.id === editItem.id ? { ...i, ...data } : i))
        .sort((a, b) => a.key.localeCompare(b.key, "th"))
    );
    toast.success("บันทึกแล้ว");
    closeEdit();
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

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button type="button" onClick={openAdd}>
          <Plus className="h-4 w-4" />
          เพิ่มข้อมูลติดต่อ
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {items.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">
              ยังไม่มีข้อมูลติดต่อ — กดเพิ่มเพื่อเริ่มต้น
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-medium">ป้ายชื่อ</th>
                    <th className="px-4 py-3 font-medium">Key</th>
                    <th className="px-4 py-3 font-medium">ค่า</th>
                    <th className="px-4 py-3 font-medium">สถานะ</th>
                    <th className="px-4 py-3 font-medium">อัปเดต</th>
                    <th className="px-4 py-3 font-medium" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">
                          {item.label || "—"}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="muted">{item.key}</Badge>
                      </td>
                      <td className="max-w-[18rem] truncate px-4 py-3 text-slate-500">
                        {item.value}
                      </td>
                      <td className="px-4 py-3">
                        {item.isPublic ? (
                          <Badge variant="success">สาธารณะ</Badge>
                        ) : (
                          <Badge variant="warning">ซ่อน</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {formatDate(item.updatedAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => openEdit(item)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            แก้ไข
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="text-red-600 hover:bg-red-50 hover:text-red-700"
                            onClick={() => removeItem(item.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            ลบ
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

      <Dialog open={addOpen} onOpenChange={(open) => !open && closeAdd()}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>เพิ่มข้อมูลติดต่อ</DialogTitle>
          </DialogHeader>
          <form onSubmit={createItem} className="space-y-4">
            <div className="space-y-2">
              <Label>Key</Label>
              <Input
                value={key}
                onChange={(e) => setKey(e.target.value)}
                placeholder="phone"
                required
              />
            </div>
            <div className="space-y-2">
              <Label>ป้ายชื่อ</Label>
              <Input
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="โทรศัพท์"
              />
            </div>
            <div className="space-y-2">
              <Label>ค่า</Label>
              <Input
                value={value}
                onChange={(e) => setValue(e.target.value)}
                required
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
              />
              แสดงสาธารณะ
            </label>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={closeAdd}>
                ยกเลิก
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                เพิ่ม
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(editItem)} onOpenChange={(open) => !open && closeEdit()}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>แก้ไขข้อมูลติดต่อ</DialogTitle>
          </DialogHeader>
          <form onSubmit={saveEdit} className="space-y-4">
            <div className="space-y-2">
              <Label>Key</Label>
              <Input
                value={editKey}
                onChange={(e) => setEditKey(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>ป้ายชื่อ</Label>
              <Input
                value={editLabel}
                onChange={(e) => setEditLabel(e.target.value)}
                placeholder="โทรศัพท์"
              />
            </div>
            <div className="space-y-2">
              <Label>ค่า</Label>
              <Input
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                required
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={editPublic}
                onChange={(e) => setEditPublic(e.target.checked)}
              />
              แสดงสาธารณะ
            </label>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={closeEdit}>
                ยกเลิก
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                บันทึก
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
