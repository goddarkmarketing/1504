"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { X, Shield } from "lucide-react";
import { Sidebar } from "@/components/admin/sidebar";
import { Topbar } from "@/components/admin/topbar";
import { adminNav } from "@/lib/nav";
import { cn } from "@/lib/utils";

type AdminShellProps = {
  children: React.ReactNode;
  userName?: string | null;
  userEmail?: string | null;
};

export function AdminShell({ children, userName, userEmail }: AdminShellProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const title =
    adminNav.find(
      (item) =>
        !item.isLogout && (pathname === item.href || pathname.startsWith(`${item.href}/`))
    )?.title || "จัดการ";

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
              <button type="button" onClick={() => setOpen(false)} className="rounded-md p-2 hover:bg-white/10">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
              {adminNav.map((item) => {
                const Icon = item.icon;
                const active =
                  !item.isLogout &&
                  (pathname === item.href || pathname.startsWith(`${item.href}/`));

                if (item.isLogout) {
                  return (
                    <button
                      key={item.href}
                      type="button"
                      onClick={() => signOut({ callbackUrl: "/login" })}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-white/70 hover:bg-white/10"
                    >
                      <Icon className="h-4 w-4" />
                      {item.title}
                    </button>
                  );
                }

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm",
                      active ? "bg-white/15 text-white" : "text-white/70 hover:bg-white/10"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.title}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      <div className="lg:pl-64">
        <Topbar
          title={title}
          userName={userName}
          userEmail={userEmail}
          onMenuClick={() => setOpen(true)}
        />
        <main className="p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
