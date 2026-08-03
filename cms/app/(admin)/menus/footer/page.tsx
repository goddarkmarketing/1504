import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { ensureFooterMenuColumns } from "@/lib/footer-menu";
import { ensureFooterAgentSetting } from "@/lib/footer-contact";
import { FooterMenuPreviewClient } from "@/components/menus/footer-menu-preview-client";
import { resolvePublicSiteUrl } from "@/lib/public-site-url";

export const metadata = { title: "เมนู Footer" };

export default async function FooterMenusPage() {
  const [columns, agent] = await Promise.all([
    ensureFooterMenuColumns(prisma),
    ensureFooterAgentSetting(prisma),
  ]);
  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const proto = h.get("x-forwarded-proto") || "http";
  const cmsOrigin = `${proto}://${host}`;
  const base = resolvePublicSiteUrl(cmsOrigin);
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
