"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  type FooterColumnKey,
  type FooterColumnTree,
  footerColUrl,
  parseFooterPartId,
} from "@/lib/footer-menu";

type LinkDraft = {
  id?: string;
  label: string;
  url: string;
  sortOrder: number;
  isVisible: boolean;
  _key: string;
};

type ColumnDraft = {
  id: string;
  key: FooterColumnKey;
  label: string;
  links: LinkDraft[];
};

type Props = {
  initialColumns: FooterColumnTree[];
  focusPart: string | null;
  iframeRef: React.RefObject<HTMLIFrameElement | null>;
  iframeReady?: number;
  onSaved?: () => void;
};

function toDraft(columns: FooterColumnTree[]): ColumnDraft[] {
  return columns.map((col) => ({
    id: col.id,
    key: col.key,
    label: col.label,
    links: col.links.map((link, index) => ({
      ...link,
      _key: link.id || `new-${col.key}-${index}`,
    })),
  }));
}

function toPreviewItems(columns: ColumnDraft[]) {
  const items: Array<{
    id: string;
    label: string;
    url: string;
    parentId: string | null;
    sortOrder: number;
    isVisible: boolean;
  }> = [];

  columns.forEach((col, index) => {
    items.push({
      id: col.id,
      label: col.label,
      url: footerColUrl(col.key),
      parentId: null,
      sortOrder: index,
      isVisible: true,
    });
    col.links.forEach((link, linkIndex) => {
      items.push({
        id: link.id || link._key,
        label: link.label,
        url: link.url,
        parentId: col.id,
        sortOrder: linkIndex,
        isVisible: link.isVisible,
      });
    });
  });

  return items;
}

export function FooterMenuForm({
  initialColumns,
  focusPart,
  iframeRef,
  iframeReady = 0,
  onSaved,
}: Props) {
  const router = useRouter();
  const [columns, setColumns] = useState(() => toDraft(initialColumns));
  const [saving, setSaving] = useState(false);
  const formRef = useRef(columns);
  const baselineRef = useRef(initialColumns);
  formRef.current = columns;

  const activeKey = parseFooterPartId(focusPart);

  const activeColumn = useMemo(() => {
    if (!activeKey) return null;
    return columns.find((c) => c.key === activeKey) || null;
  }, [activeKey, columns]);

  useEffect(() => {
    setColumns(toDraft(initialColumns));
    baselineRef.current = initialColumns;
  }, [initialColumns]);

  useEffect(() => {
    const win = iframeRef.current?.contentWindow;
    if (!win || !iframeReady) return;
    win.postMessage(
      { type: "CMS_PREVIEW_FOOTER", items: toPreviewItems(formRef.current) },
      "*"
    );
  }, [columns, iframeRef, iframeReady]);

  function patchColumn(key: FooterColumnKey, patch: Partial<ColumnDraft>) {
    setColumns((prev) =>
      prev.map((col) => (col.key === key ? { ...col, ...patch } : col))
    );
  }

  function patchLink(
    key: FooterColumnKey,
    linkKey: string,
    patch: Partial<LinkDraft>
  ) {
    setColumns((prev) =>
      prev.map((col) => {
        if (col.key !== key) return col;
        return {
          ...col,
          links: col.links.map((link) =>
            link._key === linkKey ? { ...link, ...patch } : link
          ),
        };
      })
    );
  }

  function addLink(key: FooterColumnKey) {
    setColumns((prev) =>
      prev.map((col) => {
        if (col.key !== key) return col;
        return {
          ...col,
          links: [
            ...col.links,
            {
              _key: `new-${key}-${Date.now()}`,
              label: "ลิงก์ใหม่",
              url: "#",
              sortOrder: col.links.length,
              isVisible: true,
            },
          ],
        };
      })
    );
  }

  function removeLink(key: FooterColumnKey, linkKey: string) {
    setColumns((prev) =>
      prev.map((col) => {
        if (col.key !== key) return col;
        return {
          ...col,
          links: col.links.filter((link) => link._key !== linkKey),
        };
      })
    );
  }

  async function saveColumn(column: ColumnDraft) {
    setSaving(true);
    try {
      const parentRes = await fetch(`/api/admin/menus/${column.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: column.label,
          url: footerColUrl(column.key),
          location: "FOOTER",
          isVisible: true,
        }),
      });
      if (!parentRes.ok) throw new Error("บันทึกหัวข้อคอลัมน์ไม่สำเร็จ");

      const prevLinks =
        baselineRef.current.find((c) => c.key === column.key)?.links || [];
      const keepIds = new Set(
        column.links.map((l) => l.id).filter(Boolean) as string[]
      );

      for (const prev of prevLinks) {
        if (!keepIds.has(prev.id)) {
          const del = await fetch(`/api/admin/menus/${prev.id}`, {
            method: "DELETE",
          });
          if (!del.ok) throw new Error("ลบลิงก์ไม่สำเร็จ");
        }
      }

      const savedLinks: LinkDraft[] = [];
      for (let i = 0; i < column.links.length; i++) {
        const link = column.links[i];
        const payload = {
          label: link.label.trim() || "ลิงก์",
          url: link.url.trim() || "#",
          location: "FOOTER" as const,
          parentId: column.id,
          sortOrder: i,
          isVisible: link.isVisible,
        };

        if (link.id) {
          const res = await fetch(`/api/admin/menus/${link.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          if (!res.ok) throw new Error("บันทึกลิงก์ไม่สำเร็จ");
          const data = await res.json();
          savedLinks.push({
            id: data.id,
            label: data.label,
            url: data.url,
            sortOrder: i,
            isVisible: data.isVisible,
            _key: data.id,
          });
        } else {
          const res = await fetch("/api/admin/menus", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          if (!res.ok) throw new Error("เพิ่มลิงก์ไม่สำเร็จ");
          const data = await res.json();
          savedLinks.push({
            id: data.id,
            label: data.label,
            url: data.url,
            sortOrder: i,
            isVisible: data.isVisible,
            _key: data.id,
          });
        }
      }

      setColumns((prev) =>
        prev.map((col) =>
          col.key === column.key
            ? { ...col, label: column.label, links: savedLinks }
            : col
        )
      );
      baselineRef.current = baselineRef.current.map((col) =>
        col.key === column.key
          ? {
              ...col,
              label: column.label,
              links: savedLinks.map((l) => ({
                id: l.id!,
                label: l.label,
                url: l.url,
                sortOrder: l.sortOrder,
                isVisible: l.isVisible,
              })),
            }
          : col
      );

      toast.success("บันทึกคอลัมน์ Footer แล้ว");
      router.refresh();
      onSaved?.();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "บันทึกไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  }

  if (!activeColumn) {
    return (
      <p className="text-sm text-slate-500">
        คลิกคอลัมน์เมนูในพรีวิวด้านล่างเพื่อแก้ไขชื่อคอลัมน์และรายการลิงก์
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>ชื่อคอลัมน์</Label>
        <Input
          value={activeColumn.label}
          onChange={(e) => patchColumn(activeColumn.key, { label: e.target.value })}
        />
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <Label>รายการลิงก์</Label>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => addLink(activeColumn.key)}
          >
            <Plus className="h-3.5 w-3.5" />
            เพิ่ม
          </Button>
        </div>

        {activeColumn.links.length === 0 ? (
          <p className="text-sm text-slate-500">ยังไม่มีลิงก์ในคอลัมน์นี้</p>
        ) : (
          activeColumn.links.map((link) => (
            <div
              key={link._key}
              className="space-y-2 rounded-lg border border-slate-200 p-3"
            >
              <Input
                value={link.label}
                onChange={(e) =>
                  patchLink(activeColumn.key, link._key, { label: e.target.value })
                }
                placeholder="ชื่อลิงก์"
              />
              <Input
                value={link.url}
                onChange={(e) =>
                  patchLink(activeColumn.key, link._key, { url: e.target.value })
                }
                placeholder="เช่น services.html"
              />
              <div className="flex items-center justify-between gap-2">
                <label className="flex items-center gap-2 text-sm text-slate-600">
                  <input
                    type="checkbox"
                    checked={link.isVisible}
                    onChange={(e) =>
                      patchLink(activeColumn.key, link._key, {
                        isVisible: e.target.checked,
                      })
                    }
                  />
                  แสดง
                </label>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="text-red-600 hover:bg-red-50 hover:text-red-700"
                  onClick={() => removeLink(activeColumn.key, link._key)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  ลบ
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      <Button
        type="button"
        className="w-full"
        disabled={saving}
        onClick={() => saveColumn(activeColumn)}
      >
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        บันทึกคอลัมน์นี้
      </Button>
    </div>
  );
}
