"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  Shield,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  adminNav,
  isNavChildActive,
  isNavItemActive,
  type AdminNavItem,
} from "@/lib/nav";
import { useSidebar } from "@/components/admin/sidebar-context";

function NavItems({
  collapsed,
  onNavigate,
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    adminNav.forEach((item) => {
      if (item.children && isNavItemActive(pathname, item)) {
        initial[item.href] = true;
      }
    });
    return initial;
  });
  const [flyoutKey, setFlyoutKey] = useState<string | null>(null);

  function toggleGroup(key: string) {
    if (collapsed) {
      setFlyoutKey((prev) => (prev === key ? null : key));
      return;
    }
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  useEffect(() => {
    if (!collapsed) setFlyoutKey(null);
  }, [collapsed]);

  return (
    <>
      {adminNav.map((item) => (
        <NavItem
          key={item.href}
          item={item}
          pathname={pathname}
          collapsed={!!collapsed}
          open={collapsed ? flyoutKey === item.href : !!openGroups[item.href]}
          onToggle={() => toggleGroup(item.href)}
          onCloseFlyout={() => setFlyoutKey(null)}
          onNavigate={onNavigate}
        />
      ))}
    </>
  );
}

function NavItem({
  item,
  pathname,
  collapsed,
  open,
  onToggle,
  onCloseFlyout,
  onNavigate,
}: {
  item: AdminNavItem;
  pathname: string;
  collapsed: boolean;
  open: boolean;
  onToggle: () => void;
  onCloseFlyout: () => void;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;
  const active = isNavItemActive(pathname, item);
  const flyoutRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!collapsed || !open) return;

    function onPointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (flyoutRef.current && !flyoutRef.current.contains(target)) {
        onCloseFlyout();
      }
    }

    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [collapsed, open, onCloseFlyout]);

  if (item.isLogout) {
    return (
      <button
        type="button"
        title={collapsed ? item.title : undefined}
        onClick={() => signOut({ callbackUrl: "/login" })}
        className={cn(
          "flex w-full items-center rounded-lg text-sm text-white/70 transition-colors hover:bg-white/10 hover:text-white",
          collapsed ? "justify-center px-2 py-2.5" : "gap-3 px-3 py-2.5"
        )}
      >
        <Icon className="h-4 w-4 shrink-0" />
        {!collapsed && item.title}
      </button>
    );
  }

  if (item.children?.length) {
    return (
      <div ref={flyoutRef} className="relative space-y-0.5">
        <button
          type="button"
          title={collapsed ? item.title : undefined}
          onClick={onToggle}
          className={cn(
            "flex w-full items-center rounded-lg text-sm transition-colors",
            collapsed ? "justify-center px-2 py-2.5" : "gap-3 px-3 py-2.5",
            active
              ? "bg-white/10 font-medium text-white"
              : "text-white/70 hover:bg-white/10 hover:text-white"
          )}
        >
          <Icon className="h-4 w-4 shrink-0" />
          {!collapsed && (
            <>
              <span className="flex-1 text-left">{item.title}</span>
              {open ? (
                <ChevronDown className="h-4 w-4 shrink-0 opacity-70" />
              ) : (
                <ChevronRight className="h-4 w-4 shrink-0 opacity-70" />
              )}
            </>
          )}
        </button>

        {!collapsed && open && (
          <div className="ml-3 space-y-0.5 border-l border-white/10 pl-2">
            {item.children.map((child) => (
              <ChildLink
                key={child.href}
                child={child}
                pathname={pathname}
                onNavigate={onNavigate}
              />
            ))}
            <Link
              href="/pages"
              onClick={onNavigate}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[12px] text-white/50 transition-colors hover:bg-white/10 hover:text-white/80"
            >
              จัดการหน้าทั้งหมด…
            </Link>
          </div>
        )}

        {collapsed && open && (
          <div className="absolute left-full top-0 z-50 ml-2 min-w-[220px] rounded-xl border border-white/10 bg-navy p-2 shadow-2xl">
            <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-white/50">
              {item.title}
            </p>
            <div className="space-y-0.5">
              {item.children.map((child) => (
                <ChildLink
                  key={child.href}
                  child={child}
                  pathname={pathname}
                  onNavigate={() => {
                    onNavigate?.();
                    onCloseFlyout();
                  }}
                />
              ))}
              <Link
                href="/pages"
                onClick={() => {
                  onNavigate?.();
                  onCloseFlyout();
                }}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[12px] text-white/50 transition-colors hover:bg-white/10 hover:text-white/80"
              >
                จัดการหน้าทั้งหมด…
              </Link>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <Link
      href={item.href}
      title={collapsed ? item.title : undefined}
      onClick={onNavigate}
      className={cn(
        "flex items-center rounded-lg text-sm transition-colors",
        collapsed ? "justify-center px-2 py-2.5" : "gap-3 px-3 py-2.5",
        active
          ? "bg-white/15 font-medium text-white"
          : "text-white/70 hover:bg-white/10 hover:text-white"
      )}
    >
      <Icon className="h-4 w-4 shrink-0" />
      {!collapsed && item.title}
    </Link>
  );
}

function ChildLink({
  child,
  pathname,
  onNavigate,
}: {
  child: { title: string; href: string; icon?: AdminNavItem["icon"] };
  pathname: string;
  onNavigate?: () => void;
}) {
  const ChildIcon = child.icon;
  const childActive = isNavChildActive(pathname, child.href);

  return (
    <Link
      href={child.href}
      onClick={onNavigate}
      className={cn(
        "flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] transition-colors",
        childActive
          ? "bg-white/15 font-medium text-white"
          : "text-white/65 hover:bg-white/10 hover:text-white"
      )}
    >
      {ChildIcon ? (
        <ChildIcon className="h-3.5 w-3.5 shrink-0 opacity-80" />
      ) : (
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-white/40" />
      )}
      {child.title}
    </Link>
  );
}

export function Sidebar() {
  const { collapsed, toggle } = useSidebar();

  return (
    <aside
      data-feedback-id="sidebar-navigation"
      className={cn(
        "fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-slate-200 bg-navy text-white transition-[width] duration-300 ease-in-out lg:flex",
        collapsed ? "w-[72px]" : "w-64"
      )}
    >
      <div
        className={cn(
          "flex h-16 items-center border-b border-white/10",
          collapsed ? "justify-center px-2" : "gap-2 px-5"
        )}
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gold/20 text-gold">
          <Shield className="h-5 w-5" />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold tracking-wide">KAE CMS</p>
            <p className="truncate text-[11px] text-white/60">แผงจัดการเว็บไซต์</p>
          </div>
        )}
      </div>

      <nav className="flex-1 space-y-0.5 overflow-x-hidden overflow-y-auto p-2">
        <NavItems collapsed={collapsed} />
      </nav>

      <div className="border-t border-white/10 p-2">
        <button
          type="button"
          onClick={toggle}
          title={collapsed ? "ขยายเมนู" : "ย่อเมนู"}
          className={cn(
            "flex w-full items-center rounded-lg text-sm text-white/70 transition-colors hover:bg-white/10 hover:text-white",
            collapsed ? "justify-center px-2 py-2.5" : "gap-3 px-3 py-2.5"
          )}
        >
          {collapsed ? (
            <PanelLeftOpen className="h-4 w-4 shrink-0" />
          ) : (
            <>
              <PanelLeftClose className="h-4 w-4 shrink-0" />
              <span className="flex-1 text-left">ย่อเมนู</span>
              <ChevronLeft className="h-4 w-4 shrink-0 opacity-60" />
            </>
          )}
        </button>
      </div>
    </aside>
  );
}

export function MobileNav({ onClose }: { onClose: () => void }) {
  return <NavItems onNavigate={onClose} />;
}
