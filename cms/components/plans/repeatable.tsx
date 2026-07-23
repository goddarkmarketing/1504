"use client";

import { useState } from "react";
import { GripVertical, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ItemWithId = { id: string };

export function RepeatableSection({
  title,
  description,
  count,
  onAdd,
  addLabel = "เพิ่มรายการ",
  children,
}: {
  title: string;
  description?: string;
  count: number;
  onAdd: () => void;
  addLabel?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
          {description && <p className="mt-1 text-xs text-slate-500">{description}</p>}
        </div>
        <Button type="button" size="sm" variant="outline" onClick={onAdd}>
          <Plus className="h-4 w-4" />
          {addLabel}
        </Button>
      </div>
      {count === 0 ? (
        <p className="rounded-lg bg-slate-50 px-3 py-4 text-sm text-slate-500">
          ยังไม่มีรายการ — กดปุ่มเพิ่มเพื่อเริ่มต้น
        </p>
      ) : (
        <div className="space-y-2">{children}</div>
      )}
    </div>
  );
}

export function DraggableItem({
  id,
  onMove,
  onRemove,
  children,
  className,
  variant = "stack",
}: {
  id: string;
  onMove: (activeId: string, overId: string) => void;
  onRemove: () => void;
  children: React.ReactNode;
  className?: string;
  /** stack = header บน / เนื้อหาล่าง, inline = ทั้งแถวอยู่ในบรรทัดเดียว */
  variant?: "stack" | "inline";
}) {
  const [dragging, setDragging] = useState(false);
  const [over, setOver] = useState(false);

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        const activeId = e.dataTransfer.getData("text/plain");
        setOver(false);
        if (activeId) onMove(activeId, id);
      }}
      className={cn(
        "rounded-lg border border-slate-200 bg-slate-50/70 transition-colors",
        variant === "inline" ? "flex items-start gap-2 px-2 py-2" : "p-3",
        dragging && "opacity-60",
        over && "border-navy ring-2 ring-navy/20",
        className
      )}
    >
      <div
        draggable
        onDragStart={(e) => {
          e.dataTransfer.setData("text/plain", id);
          e.dataTransfer.effectAllowed = "move";
          setDragging(true);
        }}
        onDragEnd={() => {
          setDragging(false);
          setOver(false);
        }}
        className={cn(
          "mt-2 flex shrink-0 cursor-grab items-center text-slate-400 active:cursor-grabbing",
          variant === "stack" && "mb-3 mt-0 w-full justify-between gap-2"
        )}
        title="ลากเพื่อเรียงลำดับ"
      >
        <div className="flex items-center gap-1.5">
          <GripVertical className="h-4 w-4" />
          {variant === "stack" && <span className="text-xs">ลากเพื่อเรียงลำดับ</span>}
        </div>
        {variant === "stack" && (
          <Button type="button" size="icon" variant="ghost" onClick={onRemove} aria-label="ลบ">
            <Trash2 className="h-4 w-4 text-red-600" />
          </Button>
        )}
      </div>

      <div className={cn(variant === "inline" && "min-w-0 flex-1")}>{children}</div>

      {variant === "inline" && (
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="mt-2 shrink-0"
          onClick={onRemove}
          aria-label="ลบ"
        >
          <Trash2 className="h-4 w-4 text-red-600" />
        </Button>
      )}
    </div>
  );
}

export type { ItemWithId };
