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
  PanelsTopLeft,
  Layers,
  ShieldCheck,
} from "lucide-react";

export type AdminNavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  isLogout?: boolean;
};

export const adminNav: AdminNavItem[] = [
  { title: "แดชบอร์ด", href: "/dashboard", icon: LayoutDashboard },
  { title: "หน้าเว็บ", href: "/pages", icon: FileText },
  { title: "แผนประกัน", href: "/plans", icon: ShieldCheck },
  { title: "แบนเนอร์", href: "/banners", icon: PanelsTopLeft },
  { title: "เนื้อหา", href: "/content", icon: Layers },
  { title: "คลังสื่อ", href: "/media", icon: ImageIcon },
  { title: "บทความ", href: "/articles", icon: Newspaper },
  { title: "เมนู", href: "/menus", icon: Menu },
  { title: "ข้อมูลติดต่อ", href: "/contacts", icon: Phone },
  { title: "ผู้ใช้งาน", href: "/users", icon: Users },
  { title: "ตั้งค่า", href: "/settings", icon: Settings },
  { title: "โปรไฟล์", href: "/profile", icon: UserCircle },
  { title: "ออกจากระบบ", href: "/api/auth/signout", icon: LogOut, isLogout: true },
];
