"use client";

import { useState } from "react";
import { X, Shield } from "lucide-react";
import { Sidebar, MobileNav } from "@/components/admin/sidebar";
import { SidebarProvider, useSidebar } from "@/components/admin/sidebar-context";
import { PreviewToolbarProvider } from "@/components/pages/preview-toolbar-context";
import { Topbar } from "@/components/admin/topbar";
import { AdminFeedbackTool } from "@/components/feedback/admin-feedback-tool";
import { resolveNavTitle } from "@/lib/nav";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

type AdminShellProps = {
  children: React.ReactNode;
  userName?: string | null;
  userEmail?: string | null;
};

function AdminShellInner({ children, userName, userEmail }: AdminShellProps) {
  const [open, setOpen] = useState(false);
  const { collapsed } = useSidebar();
  const pathname = usePathname();
  const title = resolveNavTitle(pathname);
  const planSegment = pathname.match(/^\/plans\/([^/]+)$/)?.[1];
  const articleSegment = pathname.match(/^\/articles\/([^/]+)$/)?.[1];
  const newsSegment = pathname.match(/^\/news\/([^/]+)$/)?.[1];
  const isPreview =
    pathname.startsWith("/pages/preview/") ||
    pathname === "/menus/footer" ||
    Boolean(planSegment && !["categories", "new"].includes(planSegment)) ||
    Boolean(articleSegment && !["categories", "new"].includes(articleSegment)) ||
    Boolean(newsSegment && !["categories", "new"].includes(newsSegment));

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-slate-900/40"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 flex w-72 flex-col bg-navy text-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-gold" />
                <span className="font-semibold">KAE CMS</span>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md p-2 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
              <MobileNav onClose={() => setOpen(false)} />
            </nav>
          </div>
        </div>
      )}

      <div
        className={cn(
          "transition-[padding] duration-300 ease-in-out",
          collapsed ? "lg:pl-[72px]" : "lg:pl-64"
        )}
      >
        <Topbar
          title={title}
          userName={userName}
          userEmail={userEmail}
          onMenuClick={() => setOpen(true)}
        />
        <main
          data-feedback-id="admin-main-content"
          className={isPreview ? "p-0 lg:p-0" : "p-4 lg:p-6"}
        >
          {children}
        </main>
      </div>

      <AdminFeedbackTool userName={userName} />
    </div>
  );
}

export function AdminShell(props: AdminShellProps) {
  return (
    <SidebarProvider>
      <PreviewToolbarProvider>
        <AdminShellInner {...props} />
      </PreviewToolbarProvider>
    </SidebarProvider>
  );
}
