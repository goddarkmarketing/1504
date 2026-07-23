import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { ensureFooterMenuColumns } from "@/lib/footer-menu";
import { ensureFooterAgentSetting } from "@/lib/footer-contact";
import { FooterMenuPreviewClient } from "@/components/menus/footer-menu-preview-client";

export const metadata = { title: "เมนู Footer" };

function siteBase(cmsOrigin: string) {
  let base = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "";
  if (!base || /localhost|127\.0\.0\.1|192\.168\.|10\./.test(cmsOrigin)) {
    base = "http://localhost/1504";
  }
  return base;
}

export default async function FooterMenusPage() {
  const [columns, agent] = await Promise.all([
    ensureFooterMenuColumns(prisma),
    ensureFooterAgentSetting(prisma),
  ]);
  const h = await headers();
  const host = h.get("host") || "localhost:3000";
  const proto = h.get("x-forwarded-proto") || "http";
  const cmsOrigin = `${proto}://${host}`;
  const base = siteBase(cmsOrigin);
  const openSiteUrl = `${base}/index.html`;
  const previewUrl = `${openSiteUrl}?cms_preview=1&cms_focus=footer&cms_admin=${encodeURIComponent(cmsOrigin.replace(/\/$/, ""))}`;

  return (
    <FooterMenuPreviewClient
      columns={columns}
      agent={agent}
      previewUrl={previewUrl}
      openSiteUrl={openSiteUrl}
    />
  );
}
