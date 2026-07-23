"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ExternalLink, Minus, Plus, RefreshCw, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionEditDrawer } from "@/components/pages/section-edit-drawer";
import { CollectionEditDrawer } from "@/components/pages/collection-edit-drawer";
import { usePreviewToolbar } from "@/components/pages/preview-toolbar-context";
import { useSidebar } from "@/components/admin/sidebar-context";
import type { CollectionEntityType, SitePageConfig } from "@/lib/site-pages";
import { previewSitePages } from "@/lib/site-pages";
import { cn } from "@/lib/utils";

type Props = {
  config: SitePageConfig;
  previewUrl: string;
};

const ZOOM_STORAGE_KEY = "kae-cms-preview-zoom";
const ZOOM_MIN = 50;
const ZOOM_MAX = 100;
const ZOOM_STEP = 10;
const DEFAULT_ZOOM = 80;

export function PagePreviewEditor({ config, previewUrl }: Props) {
  const [refreshToken, setRefreshToken] = useState(0);
  const [editSectionId, setEditSectionId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collectionOpen, setCollectionOpen] = useState(false);
  const [collectionType, setCollectionType] = useState<"plan" | "article" | null>(null);
  const [collectionLabel, setCollectionLabel] = useState("");
  const [zoom, setZoom] = useState(DEFAULT_ZOOM);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const { setCollapsed } = useSidebar();
  const { setActions } = usePreviewToolbar();

  useEffect(() => {
    const saved = Number(localStorage.getItem(ZOOM_STORAGE_KEY));
    if (saved >= ZOOM_MIN && saved <= ZOOM_MAX) setZoom(saved);
  }, []);

  const changeZoom = useCallback((next: number) => {
    const value = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, next));
    setZoom(value);
    localStorage.setItem(ZOOM_STORAGE_KEY, String(value));
  }, []);

  const refresh = useCallback(() => setRefreshToken((t) => t + 1), []);

  const iframeSrc = useMemo(() => {
    const sep = previewUrl.includes("?") ? "&" : "?";
    return `${previewUrl}${sep}_t=${refreshToken}`;
  }, [previewUrl, refreshToken]);

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.data?.type === "CMS_EDIT_SECTION" && event.data.sectionId) {
        setCollectionOpen(false);
        setEditSectionId(event.data.sectionId);
        setDrawerOpen(true);
        setCollapsed(true);
        setZoom((current) => {
          if (current > 75) {
            localStorage.setItem(ZOOM_STORAGE_KEY, "70");
            return 70;
          }
          return current;
        });
      }
      if (event.data?.type === "CMS_EDIT_COLLECTION" && event.data.entityType) {
        setDrawerOpen(false);
        setCollectionType(event.data.entityType as CollectionEntityType);
        setCollectionLabel(String(event.data.label || "").replace(/^แก้ไข:\s*/, ""));
        setCollectionOpen(true);
        setCollapsed(true);
        setZoom((current) => {
          if (current > 75) {
            localStorage.setItem(ZOOM_STORAGE_KEY, "70");
            return 70;
          }
          return current;
        });
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [setCollapsed]);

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
            title="ย่อพรีวิว"
          >
            <Minus className="h-3.5 w-3.5" />
          </Button>
          <span className="min-w-[2.5rem] text-center text-xs font-medium leading-none text-slate-600">
            {zoom}%
          </span>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="h-7 w-7 shrink-0"
            disabled={zoom >= ZOOM_MAX}
            onClick={() => changeZoom(zoom + ZOOM_STEP)}
            title="ขยายพรีวิว"
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="h-7 px-2 text-xs"
            onClick={() => changeZoom(100)}
          >
            เต็ม
          </Button>
        </div>
        <Button type="button" size="sm" variant="outline" className="h-8" onClick={refresh}>
          <RefreshCw className="h-4 w-4" />
          <span className="hidden xl:inline">รีเฟรช</span>
        </Button>
        <Button asChild size="sm" variant="outline" className="h-8">
          <a href={previewUrl.split("?")[0]} target="_blank" rel="noopener noreferrer">
            <ExternalLink className="h-4 w-4" />
            <span className="hidden xl:inline">เปิดหน้าจริง</span>
          </a>
        </Button>
        <Button asChild size="sm" variant="ghost" className="h-8">
          <Link href={`/pages`}>
            <Settings2 className="h-4 w-4" />
            <span className="hidden xl:inline">ตั้งค่าขั้นสูง</span>
          </Link>
        </Button>
      </div>
    );

    return () => setActions(null);
  }, [zoom, changeZoom, refresh, previewUrl, setActions]);

  const tabs = useMemo(() => previewSitePages, []);
  const scale = zoom / 100;

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col">
      <div className="flex flex-wrap gap-1 border-b border-slate-200 bg-slate-50 px-4 py-2 lg:px-6">
        {tabs.map((tab) => (
          <Link
            key={tab.slug}
            href={`/pages/preview/${tab.slug}`}
            className={
              tab.slug === config.slug
                ? "rounded-lg bg-navy px-3 py-1.5 text-sm font-medium text-white"
                : "rounded-lg px-3 py-1.5 text-sm text-slate-600 hover:bg-white hover:text-navy"
            }
          >
            {tab.navLabel}
          </Link>
        ))}
      </div>

      <div
        className={cn(
          "relative flex-1 bg-slate-200 transition-[padding] duration-300",
          (drawerOpen || collectionOpen) && "pr-[22rem]"
        )}
      >
        <div className="mx-auto h-full max-w-[1440px] p-3 lg:p-4">
          <div className="h-[calc(100vh-8.5rem)] overflow-auto rounded-xl border border-slate-300 bg-white shadow-sm">
            <div
              className="origin-top-left"
              style={{
                width: `${100 / scale}%`,
                height: `${100 / scale}%`,
                transform: `scale(${scale})`,
              }}
            >
              <iframe
                ref={iframeRef}
                key={iframeSrc}
                title={`Preview ${config.title}`}
                src={iframeSrc}
                className="h-full min-h-[calc(100vh-8.5rem)] w-full border-0"
              />
            </div>
          </div>
        </div>
        {!drawerOpen && !collectionOpen && (
          <div className="pointer-events-none absolute bottom-6 left-1/2 z-10 -translate-x-1/2 rounded-full bg-navy/90 px-4 py-2 text-xs text-white shadow-lg">
            คลิกส่วนเนื้อหาหรือการ์ดแผน/บทความ/ข่าวสารเพื่อแก้ไข
          </div>
        )}
      </div>

      <SectionEditDrawer
        sectionId={editSectionId}
        open={drawerOpen}
        iframeRef={iframeRef}
        onClose={() => setDrawerOpen(false)}
        onRevert={refresh}
      />
      <CollectionEditDrawer
        open={collectionOpen}
        entityType={collectionType}
        label={collectionLabel}
        contentKind={config.slug === "reviews" ? "NEWS" : "ARTICLE"}
        onClose={() => setCollectionOpen(false)}
        onSaved={refresh}
      />
    </div>
  );
}
