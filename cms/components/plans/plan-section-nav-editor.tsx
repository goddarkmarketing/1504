"use client";

import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  PLAN_SECTION_NAV_KEYS,
  PLAN_SIDEBAR_NAV_KEYS,
  type PlanSectionNav,
  type PlanSectionNavKey,
} from "@/lib/plan-section-nav";

const KEY_HINT: Record<PlanSectionNavKey, string> = {
  overview: "ส่วนภาพรวมด้านบน",
  highlights: "ส่วนจุดเด่น",
  planInfo: "ส่วนข้อมูลแผน",
  suitable: "ส่วนเหมาะกับใคร",
  faq: "ส่วนคำถามที่พบบ่อย",
  cta: "แบนเนอร์สนใจแผนนี้ (ด้านล่าง)",
};

type Props = {
  value: PlanSectionNav;
  onChange: (next: PlanSectionNav) => void;
  /** When set, show only this section's visibility controls */
  focusKey?: PlanSectionNavKey | null;
};

export function PlanSectionNavEditor({ value, onChange, focusKey }: Props) {
  function patch(
    key: PlanSectionNavKey,
    partial: Partial<PlanSectionNav[PlanSectionNavKey]>
  ) {
    onChange({
      ...value,
      [key]: { ...value[key], ...partial },
    });
  }

  const keys = focusKey
    ? PLAN_SECTION_NAV_KEYS.filter((k) => k === focusKey)
    : PLAN_SECTION_NAV_KEYS;

  return (
    <div className="space-y-4">
      {!focusKey ? (
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            เมนูนำทางและส่วนแสดงผล
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            แก้ชื่อในไซต์บาร์ และเปิด/ปิดการแสดงแต่ละส่วนบนหน้าแผน
          </p>
        </div>
      ) : null}

      <div className="space-y-3">
        {keys.map((key) => {
          const item = value[key];
          const visible = item.visible !== false;
          const inSidebar = PLAN_SIDEBAR_NAV_KEYS.includes(key);
          return (
            <div
              key={key}
              className="rounded-xl border border-slate-200 bg-slate-50/80 p-3"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-slate-500">
                  {KEY_HINT[key]}
                </p>
                <Button
                  type="button"
                  size="sm"
                  variant={visible ? "outline" : "danger"}
                  className="h-8 gap-1.5"
                  onClick={() => patch(key, { visible: !visible })}
                >
                  {visible ? (
                    <>
                      <Eye className="h-3.5 w-3.5" />
                      แสดง
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      ซ่อน
                    </>
                  )}
                </Button>
              </div>
              {inSidebar ? (
                <>
                  <Label className="text-xs">ชื่อในเมนู</Label>
                  <Input
                    className="mt-1"
                    value={item.label}
                    disabled={!visible}
                    onChange={(e) => patch(key, { label: e.target.value })}
                    placeholder={KEY_HINT[key]}
                  />
                </>
              ) : (
                <>
                  <Label className="text-xs">ชื่อส่วน</Label>
                  <Input
                    className="mt-1"
                    value={item.label}
                    disabled={!visible}
                    onChange={(e) => patch(key, { label: e.target.value })}
                    placeholder="สนใจแผนนี้"
                  />
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
