"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Download,
  FileJson,
  FileText,
  Filter,
  Loader2,
  Package,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  CATEGORY_LABELS,
  PRIORITY_LABELS,
  STATUS_LABELS,
  type FeedbackItem,
  type FeedbackStatus,
} from "@/lib/feedback-shared";

type Props = { initialItems: FeedbackItem[] };

function priorityVariant(p: string): "default" | "success" | "warning" | "muted" {
  if (p === "high") return "warning";
  if (p === "medium") return "default";
  return "muted";
}

function statusVariant(s: string): "default" | "success" | "warning" | "muted" {
  if (s === "completed") return "success";
  if (s === "in-progress") return "default";
  if (s === "rejected") return "muted";
  return "warning";
}

export function FeedbackManager({ initialItems }: Props) {
  const [items, setItems] = useState(initialItems);
  const [page, setPage] = useState("all");
  const [category, setCategory] = useState("all");
  const [priority, setPriority] = useState("all");
  const [status, setStatus] = useState("all");
  const [q, setQ] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  const pages = useMemo(() => {
    const set = new Set(items.map((i) => i.page || i.route).filter(Boolean));
    return Array.from(set).sort((a, b) => a.localeCompare(b, "th"));
  }, [items]);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (page !== "all" && item.page !== page && item.route !== page) return false;
      if (category !== "all" && item.category !== category) return false;
      if (priority !== "all" && item.priority !== priority) return false;
      if (status !== "all" && item.status !== status) return false;
      if (q.trim()) {
        const hay = `${item.id} ${item.comment} ${item.page} ${item.section} ${item.clientName}`.toLowerCase();
        if (!hay.includes(q.trim().toLowerCase())) return false;
      }
      return true;
    });
  }, [items, page, category, priority, status, q]);

  async function updateStatus(id: string, next: FeedbackStatus) {
    setBusyId(id);
    const res = await fetch(`/api/admin/feedback/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    setBusyId(null);
    if (!res.ok) {
      toast.error("อัปเดตสถานะไม่สำเร็จ");
      return;
    }
    const updated = (await res.json()) as FeedbackItem;
    setItems((prev) => prev.map((i) => (i.id === id ? updated : i)));
    toast.success("อัปเดตสถานะแล้ว");
  }

  async function removeItem(id: string) {
    if (!confirm(`ลบ ${id} ใช่หรือไม่?`)) return;
    setBusyId(id);
    const res = await fetch(`/api/admin/feedback/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    setBusyId(null);
    if (!res.ok) {
      toast.error("ลบไม่สำเร็จ");
      return;
    }
    setItems((prev) => prev.filter((i) => i.id !== id));
    toast.success("ลบรายการแล้ว");
  }

  async function exportFile(format: string) {
    setExporting(true);
    try {
      const res = await fetch(
        `/api/admin/feedback/export?format=${encodeURIComponent(format)}`
      );
      if (!res.ok) {
        toast.error("Export ไม่สำเร็จ");
        return;
      }
      const blob = await res.blob();
      const cd = res.headers.get("Content-Disposition") || "";
      const match = /filename="([^"]+)"/.exec(cd);
      const name = match?.[1] || `feedback.${format}`;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = name;
      a.click();
      URL.revokeObjectURL(a.href);
      toast.success("ดาวน์โหลดแล้ว");
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="space-y-4 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <Filter className="h-4 w-4 text-slate-400" />
            <span className="text-sm font-medium text-slate-700">ตัวกรอง</span>
            <Badge variant="muted">{filtered.length} รายการ</Badge>
          </div>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
            <div className="space-y-1.5">
              <Label>ค้นหา</Label>
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="รหัส / รายละเอียด / ผู้แจ้ง"
              />
            </div>
            <div className="space-y-1.5">
              <Label>หน้า</Label>
              <Select value={page} onChange={(e) => setPage(e.target.value)}>
                <option value="all">ทั้งหมด</option>
                {pages.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>ประเภท</Label>
              <Select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="all">ทั้งหมด</option>
                {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>ความสำคัญ</Label>
              <Select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="all">ทั้งหมด</option>
                {Object.entries(PRIORITY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>สถานะ</Label>
              <Select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="all">ทั้งหมด</option>
                {Object.entries(STATUS_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={exporting}
              onClick={() => exportFile("json")}
            >
              <FileJson className="h-4 w-4" />
              Export JSON
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={exporting}
              onClick={() => exportFile("md")}
            >
              <FileText className="h-4 w-4" />
              Export Markdown
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={exporting}
              onClick={() => exportFile("images")}
            >
              <Download className="h-4 w-4" />
              Download Screenshots
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={exporting}
              onClick={() => exportFile("package")}
            >
              {exporting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Package className="h-4 w-4" />
              )}
              Export Feedback Package
            </Button>
          </div>
        </CardContent>
      </Card>

      {!filtered.length ? (
        <Card>
          <CardContent className="p-8 text-center text-sm text-slate-500">
            ยังไม่มีรายการ Feedback ตามตัวกรองนี้
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filtered.map((item) => {
            const img = item.screenshot
              ? `/api/admin/feedback/images/${encodeURIComponent(
                  item.screenshot.replace(/^images\//, "")
                )}`
              : "";
            return (
              <Card key={item.id}>
                <CardContent className="grid gap-4 p-4 lg:grid-cols-[180px_1fr]">
                  <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                    {img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={img}
                        alt={item.id}
                        className="h-36 w-full object-cover object-top lg:h-full lg:min-h-[140px]"
                      />
                    ) : (
                      <div className="flex h-36 items-center justify-center text-xs text-slate-400 lg:min-h-[140px]">
                        ไม่มีภาพ
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-base font-semibold text-navy">{item.id}</p>
                        <p className="text-sm text-slate-500">
                          {item.page || item.route || "-"}
                          {item.section ? ` · ${item.section}` : ""}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        <Badge variant="muted">
                          {CATEGORY_LABELS[item.category] || item.category}
                        </Badge>
                        <Badge variant={priorityVariant(item.priority)}>
                          {PRIORITY_LABELS[item.priority] || item.priority}
                        </Badge>
                        <Badge variant={statusVariant(item.status)}>
                          {STATUS_LABELS[item.status] || item.status}
                        </Badge>
                      </div>
                    </div>

                    <p className="whitespace-pre-wrap text-sm text-slate-800">
                      {item.comment}
                    </p>

                    <div className="grid gap-1 text-xs text-slate-500 sm:grid-cols-2">
                      <p className="truncate">URL: {item.url || "-"}</p>
                      <p className="truncate">Selector: {item.selector || "-"}</p>
                      <p>ผู้แจ้ง: {item.clientName || "-"}</p>
                      <p>
                        วันที่:{" "}
                        {item.createdAt
                          ? new Date(item.createdAt).toLocaleString("th-TH")
                          : "-"}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Select
                        className="w-[180px]"
                        value={item.status}
                        disabled={busyId === item.id}
                        onChange={(e) =>
                          updateStatus(item.id, e.target.value as FeedbackStatus)
                        }
                      >
                        {Object.entries(STATUS_LABELS).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                      </Select>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={busyId === item.id}
                        onClick={() => removeItem(item.id)}
                      >
                        <Trash2 className="h-4 w-4 text-rose-500" />
                        ลบ
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
