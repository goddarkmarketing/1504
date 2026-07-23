"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { MenuItem } from "@prisma/client";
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
  initialItems: MenuItem[];
};

export function HeaderMenusTable({ initialItems }: Props) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);

  const [editItem, setEditItem] = useState<MenuItem | null>(null);
  const [editLabel, setEditLabel] = useState("");
  const [editUrl, setEditUrl] = useState("");
  const [editSortOrder, setEditSortOrder] = useState(0);
  const [editVisible, setEditVisible] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  function openEdit(item: MenuItem) {
    setEditItem(item);
    setEditLabel(item.label);
    setEditUrl(item.url);
    setEditSortOrder(item.sortOrder);
    setEditVisible(item.isVisible);
  }

  function closeEdit() {
    setEditItem(null);
    setSaving(false);
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editItem) return;
    setSaving(true);
    const res = await fetch(`/api/admin/menus/${editItem.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        label: editLabel.trim(),
        url: editUrl.trim(),
        sortOrder: editSortOrder,
        isVisible: editVisible,
        location: "HEADER",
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
        .sort((a, b) => a.sortOrder - b.sortOrder)
    );
    toast.success("บันทึกแล้ว");
    closeEdit();
    router.refresh();
  }

  async function removeItem(id: string) {
    if (!confirm("ลบลิงก์นี้จากเมนู Header?")) return;
    const res = await fetch(`/api/admin/menus/${id}`, { method: "DELETE" });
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
      <Card>
        <CardContent className="p-0">
          {items.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">ยังไม่มีลิงก์ในเมนู Header</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-medium">ชื่อเมนู</th>
                    <th className="px-4 py-3 font-medium">ลิงก์</th>
                    <th className="px-4 py-3 font-medium">ลำดับ</th>
                    <th className="px-4 py-3 font-medium">สถานะ</th>
                    <th className="px-4 py-3 font-medium">อัปเดต</th>
                    <th className="px-4 py-3 font-medium" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">{item.label}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-500">{item.url}</td>
                      <td className="px-4 py-3">{item.sortOrder}</td>
                      <td className="px-4 py-3">
                        {item.isVisible ? (
                          <Badge variant="success">แสดง</Badge>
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

      <Dialog open={Boolean(editItem)} onOpenChange={(open) => !open && closeEdit()}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>แก้ไขลิงก์เมนู</DialogTitle>
          </DialogHeader>
          <form onSubmit={saveEdit} className="space-y-4">
            <div className="space-y-2">
              <Label>ชื่อเมนู</Label>
              <Input
                value={editLabel}
                onChange={(e) => setEditLabel(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>URL</Label>
              <Input
                value={editUrl}
                onChange={(e) => setEditUrl(e.target.value)}
                placeholder="services.html"
                required
              />
            </div>
            <div className="space-y-2">
              <Label>ลำดับ</Label>
              <Input
                type="number"
                value={editSortOrder}
                onChange={(e) => setEditSortOrder(Number(e.target.value))}
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={editVisible}
                onChange={(e) => setEditVisible(e.target.checked)}
              />
              แสดงในเมนู Header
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
