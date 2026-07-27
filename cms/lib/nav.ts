import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  FileText,
  Image as ImageIcon,
  Newspaper,
  Menu,
  Phone,
  Users,
  Settings,
  UserCircle,
  LogOut,
  ShieldCheck,
  Home,
  Briefcase,
  BookOpen,
  Megaphone,
  Tags,
  PanelTop,
  PanelBottom,
  ClipboardList,
  MessageSquareWarning,
} from "lucide-react";
import { previewSitePages } from "@/lib/site-pages";

export type AdminNavChild = {
  title: string;
  href: string;
  icon?: LucideIcon;
};

export type AdminNavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  isLogout?: boolean;
  children?: AdminNavChild[];
};

const pagePreviewChildren: AdminNavChild[] = previewSitePages.map((p) => ({
  title: p.navLabel,
  href: `/pages/preview/${p.slug}`,
  icon:
    p.slug === "home"
      ? Home
      : p.slug === "services"
        ? Briefcase
        : p.slug === "articles"
          ? BookOpen
          : p.slug === "reviews"
            ? Megaphone
            : Phone,
}));

export const adminNav: AdminNavItem[] = [
  { title: "แดชบอร์ด", href: "/dashboard", icon: LayoutDashboard },
  {
    title: "หน้าเว็บ",
    href: "/pages/preview/home",
    icon: FileText,
    children: pagePreviewChildren,
  },
  {
    title: "แผนประกัน",
    href: "/plans",
    icon: ShieldCheck,
    children: [
      { title: "รายการแผน", href: "/plans", icon: ShieldCheck },
      { title: "หมวดหมู่แผน", href: "/plans/categories", icon: Tags },
      { title: "หน้าบริการ (Visual)", href: "/pages/preview/services", icon: Briefcase },
    ],
  },
  { title: "คลังสื่อ", href: "/media", icon: ImageIcon },
  {
    title: "บทความ",
    href: "/articles",
    icon: Newspaper,
    children: [
      { title: "รายการบทความ", href: "/articles", icon: Newspaper },
      { title: "หมวดหมู่บทความ", href: "/articles/categories", icon: Tags },
      { title: "หน้าบทความ (Visual)", href: "/pages/preview/articles", icon: BookOpen },
    ],
  },
  {
    title: "ข่าวสาร",
    href: "/news",
    icon: Megaphone,
    children: [
      { title: "รายการข่าวสาร", href: "/news", icon: Megaphone },
      { title: "หมวดหมู่ข่าวสาร", href: "/news/categories", icon: Tags },
      { title: "หน้าข่าวสาร (Visual)", href: "/pages/preview/reviews", icon: Megaphone },
    ],
  },
  {
    title: "เมนู",
    href: "/menus/header",
    icon: Menu,
    children: [
      { title: "เมนู Header", href: "/menus/header", icon: PanelTop },
      { title: "เมนู Footer", href: "/menus/footer", icon: PanelBottom },
    ],
  },
  { title: "ข้อมูลติดต่อ", href: "/contacts", icon: Phone },
  { title: "ฟอร์ม", href: "/forms", icon: ClipboardList },
  { title: "Feedback", href: "/feedback", icon: MessageSquareWarning },
  { title: "ผู้ใช้งาน", href: "/users", icon: Users },
  { title: "ตั้งค่า", href: "/settings", icon: Settings },
  { title: "โปรไฟล์", href: "/profile", icon: UserCircle },
  { title: "ออกจากระบบ", href: "/api/auth/signout", icon: LogOut, isLogout: true },
];

export function resolveNavTitle(pathname: string) {
  for (const item of adminNav) {
    if (item.isLogout) continue;
    if (item.children) {
      const matches = item.children.filter(
        (c) => pathname === c.href || pathname.startsWith(`${c.href}/`)
      );
      if (matches.length) {
        matches.sort((a, b) => b.href.length - a.href.length);
        return matches[0].title;
      }
      if (pathname.startsWith("/pages")) return item.title;
    }
    if (pathname === item.href || pathname.startsWith(`${item.href}/`)) {
      return item.title;
    }
  }
  return "จัดการ";
}

export function isNavItemActive(pathname: string, item: AdminNavItem) {
  if (item.isLogout) return false;
  if (item.children) {
    if (item.href.startsWith("/pages")) {
      return (
        pathname.startsWith("/pages") ||
        item.children.some(
          (c) => pathname === c.href || pathname.startsWith(`${c.href}/`)
        )
      );
    }
    return (
      pathname === item.href ||
      pathname.startsWith(`${item.href}/`) ||
      item.children.some(
        (c) => pathname === c.href || pathname.startsWith(`${c.href}/`)
      )
    );
  }
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function isNavChildActive(pathname: string, href: string) {
  if (pathname === href) return true;
  // Prefix match, but not for shallow list roots like /plans vs /plans/categories
  const depth = href.split("/").filter(Boolean).length;
  if (depth >= 2 && pathname.startsWith(`${href}/`)) return true;
  // Allow /articles/[id] to highlight "รายการบทความ"
  if (
    depth === 1 &&
    pathname.startsWith(`${href}/`) &&
    !pathname.slice(href.length + 1).includes("/")
  ) {
    // /plans/cmxxx (edit id) → active; /plans/categories → not
    const rest = pathname.slice(href.length + 1);
    const reserved = new Set(["categories", "new", "preview", "header", "footer"]);
    return !reserved.has(rest.split("/")[0] || "");
  }
  return false;
}
