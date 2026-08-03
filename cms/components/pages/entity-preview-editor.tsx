"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Minus, Plus, RefreshCw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePreviewToolbar } from "@/components/pages/preview-toolbar-context";
import { useSidebar } from "@/components/admin/sidebar-context";
import { StatusBadge } from "@/components/admin/status-badge";
import type { PublishStatus } from "@prisma/client";
import { cn } from "@/lib/utils";

export type EntityPartOption = {
  id: string;
  label: string;
};

export type EntityPartContext = {
  refreshPreview: () => void;
  refreshToken: number;
  iframeReady: number;
  activePart: string | null;
  partLabel: string;
  iframeRef: React.RefObject<HTMLIFrameElement | null>;
  closeDrawer: () => void;
  zoom: number;
};

type Props = {
  title: string;
  subtitle?: string;
  status?: PublishStatus;
  backHref: string;
  backLabel: string;
  previewUrl: string;
  openSiteUrl: string;
  drawerClassName?: string;
  previewPadClassName?: string;
  /** Parts shown as quick-select chips (and opened via iframe click) */
  parts?: EntityPartOption[];
  /** เปิดแถบแก้ไขทันที (ไม่ต้องพึ่งคลิกใน iframe) */
  defaultOpen?: boolean;
  /** เรียกเมื่อปิด drawer */
  onDrawerClose?: () => void;
  /** เนื้อหาทับหน้าพรีวิว (เช่น TextEditor แทรกเนื้อหา) */
  previewOverlay?:
    | ReactNode
    | ((ctx: { refreshPreview: () => void }) => ReactNode);
  children: (ctx: EntityPartContext) => React.ReactNode;
};

const ZOOM_STORAGE_KEY = "kae-cms-preview-zoom";
const ZOOM_MIN = 50;
const ZOOM_MAX = 100;
const ZOOM_STEP = 10;
const DEFAULT_ZOOM = 80;

export function EntityPreviewEditor({
  title,
  subtitle,
  status,
  backHref,
  backLabel,
  previewUrl,
  openSiteUrl,
  drawerClassName = "w-[28rem]",
  previewPadClassName = "pr-[28rem]",
  parts = [],
  defaultOpen = false,
  onDrawerClose,
  previewOverlay = null,
  children,
}: Props) {
  const [refreshToken, setRefreshToken] = useState(0);
  const [iframeReady, setIframeReady] = useState(0);
  const [zoom, setZoom] = useState(DEFAULT_ZOOM);
  const [drawerOpen, setDrawerOpen] = useState(defaultOpen);
  const [activePart, setActivePart] = useState<string | null>(null);
  const [partLabel, setPartLabel] = useState("แก้ไขเนื้อหา");
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const { setCollapsed } = useSidebar();
  const { setActions } = usePreviewToolbar();

  useEffect(() => {
    const saved = Number(localStorage.getItem(ZOOM_STORAGE_KEY));
    if (saved >= ZOOM_MIN && saved <= ZOOM_MAX) setZoom(saved);
  }, []);

  useEffect(() => {
    if (defaultOpen) setCollapsed(true);
  }, [defaultOpen, setCollapsed]);

  const changeZoom = useCallback((next: number) => {
    const value = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, next));
    setZoom(value);
    localStorage.setItem(ZOOM_STORAGE_KEY, String(value));
  }, []);

  const refreshPreview = useCallback(() => setRefreshToken((t) => t + 1), []);

  const openPart = useCallback(
    (part: string, label?: string) => {
      const fromList = parts.find((p) => p.id === part);
      setActivePart(part);
      setPartLabel(
        (label || fromList?.label || "แก้ไขส่วนนี้").replace(/^แก้ไข:\s*/, "")
      );
      setDrawerOpen(true);
      setCollapsed(true);
      setZoom((current) => {
        if (current > 85) {
          localStorage.setItem(ZOOM_STORAGE_KEY, "80");
          return 80;
        }
        return current;
      });
    },
    [parts, setCollapsed]
  );

  const closeDrawer = useCallback(() => {
    setDrawerOpen(false);
    setActivePart(null);
    onDrawerClose?.();
  }, [onDrawerClose]);

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      const data = event.data;
      if (!data || typeof data !== "object") return;

      // แทรก/แก้เนื้อหาฟรีฟอร์ม — ไม่เปิด drawer ด้านขวา
      if (
        data.type === "CMS_INSERT_PLAN_CONTENT" ||
        data.type === "CMS_EDIT_PLAN_CONTENT_BLOCK" ||
        data.type === "CMS_OPEN_PLAN_RTE"
      ) {
        setDrawerOpen(false);
        setActivePart(null);
        return;
      }

      if (data.type === "CMS_EDIT_ENTITY_PART" && data.part) {
        openPart(String(data.part), String(data.label || ""));
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [openPart]);

  const iframeSrc = useMemo(() => {
    const sep = previewUrl.includes("?") ? "&" : "?";
    return `${previewUrl}${sep}_t=${refreshToken}`;
  }, [previewUrl, refreshToken]);

  useEffect(() => {
    setActions(
      <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
        <div className="flex h-8 items-center gap-0.5 rounded-md border border-slate-200 bg-slate-50 px-0.5">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="h-7 w-7 shrink-0"
            disabled={zoom <= ZOOM_MIN}
            onClick={() => changeZoom(zoom - ZOOM_STEP)}
          >
            <Minus className="h-3.5 w-3.5" />
          </Button>
          <span className="min-w-[2.5rem] text-center text-xs font-medium text-slate-600">
            {zoom}%
          </span>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="h-7 w-7 shrink-0"
            disabled={zoom >= ZOOM_MAX}
            onClick={() => changeZoom(zoom + ZOOM_STEP)}
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="h-8"
          onClick={refreshPreview}
        >
          <RefreshCw className="h-3.5 w-3.5" />
          รีเฟรช
        </Button>
        <Button type="button" size="sm" variant="outline" className="h-8" asChild>
          <a href={openSiteUrl} target="_blank" rel="noopener noreferrer">
            <ExternalLink className="h-3.5 w-3.5" />
            เปิดเว็บ
          </a>
        </Button>
      </div>
    );
    return () => setActions(null);
  }, [zoom, changeZoom, refreshPreview, openSiteUrl, setActions]);

  const scale = zoom / 100;
  const overlayContent =
    typeof previewOverlay === "function"
      ? previewOverlay({ refreshPreview })
      : previewOverlay;

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col">
      <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 bg-white px-4 py-2.5 lg:px-6">
        <Button asChild variant="ghost" size="sm" className="h-8 shrink-0">
          <Link href={backHref}>
            <ArrowLeft className="h-4 w-4" />
            {backLabel}
          </Link>
        </Button>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate text-base font-semibold text-slate-900">{title}</h2>
            {status ? <StatusBadge status={status} /> : null}
          </div>
          {subtitle ? <p className="truncate text-xs text-slate-500">{subtitle}</p> : null}
        </div>
        {parts.length > 0 ? (
          <div className="flex w-full flex-wrap gap-1.5 sm:w-auto sm:justify-end">
            <Button
              type="button"
              size="sm"
              variant={drawerOpen && !activePart ? "default" : "outline"}
              className="h-8"
              onClick={() => {
                setActivePart(null);
                setPartLabel("แก้ไขเนื้อหา");
                setDrawerOpen(true);
                setCollapsed(true);
              }}
            >
              แก้ไขทั้งหมด
            </Button>
            {parts.map((part) => (
              <Button
                key={part.id}
                type="button"
                size="sm"
                variant={activePart === part.id ? "default" : "outline"}
                className="h-8"
                onClick={() => openPart(part.id, part.label)}
              >
                {part.label}
              </Button>
            ))}
          </div>
        ) : null}
      </div>

      <div
        className={cn(
          "relative flex-1 bg-slate-200 transition-[padding] duration-300",
          drawerOpen && previewPadClassName
        )}
      >
        <div className="mx-auto h-full max-w-[1440px] p-3 lg:p-4">
          <div className="h-[calc(100vh-10.5rem)] overflow-auto rounded-xl border border-slate-300 bg-white shadow-sm">
            <div
              className="origin-top-left"
              style={{
                width: `${100 / scale}%`,
                height: `${100 / scale}%`,
                transform: `scale(${scale})`,
              }}
            >
              <iframe
                key={iframeSrc}
                ref={iframeRef}
                title={`Preview ${title}`}
                src={iframeSrc}
                onLoad={() => setIframeReady((n) => n + 1)}
                className="h-full min-h-[calc(100vh-10.5rem)] w-full border-0"
              />
            </div>
          </div>
        </div>

        {drawerOpen || overlayContent ? null : (
          <div className="pointer-events-none absolute bottom-6 left-1/2 z-10 -translate-x-1/2 rounded-full bg-navy/90 px-4 py-2 text-xs text-white shadow-lg">
            คลิกส่วนบนพรีวิวเพื่อแก้ไข
          </div>
        )}

        {overlayContent ? (
          <div className="absolute inset-0 z-[95] flex items-start justify-center overflow-y-auto bg-slate-900/45 p-3 pt-6 sm:p-6">
            <div className="mb-8 w-full max-w-3xl rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl sm:p-6">
              {overlayContent}
            </div>
          </div>
        ) : null}

        <aside
          className={cn(
            "fixed bottom-0 right-0 top-16 z-[100] flex max-w-[calc(100vw-4rem)] flex-col border-l border-slate-200 bg-white shadow-2xl",
            drawerClassName,
            !drawerOpen && "hidden"
          )}
          aria-hidden={!drawerOpen}
        >
          <div className="flex items-start justify-between gap-2 border-b border-slate-100 px-4 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">{partLabel}</p>
              <p className="text-xs text-slate-500">แก้ไขแล้วเห็นในพรีวิวทันที · อย่าลืมบันทึก</p>
            </div>
            <button
              type="button"
              onClick={closeDrawer}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              aria-label="ปิด"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            {children({
              refreshPreview,
              refreshToken,
              iframeReady,
              activePart,
              partLabel,
              iframeRef,
              closeDrawer,
              zoom,
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
