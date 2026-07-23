import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { PagePreviewEditor } from "@/components/pages/page-preview-editor";
import { frontendPreviewUrl, getSitePage } from "@/lib/site-pages";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const config = getSitePage(slug);
  return { title: config ? `แก้ไข: ${config.title}` : "แก้ไขหน้าเว็บ" };
}

export default async function PagePreviewRoute({ params }: Props) {
  const { slug } = await params;
  const config = getSitePage(slug);
  if (!config || !["home", "services", "articles", "reviews", "contact"].includes(slug)) {
    notFound();
  }

  const page = await prisma.page.findFirst({ where: { slug } });
  if (!page) notFound();

  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const proto = h.get("x-forwarded-proto") || "http";
  const cmsOrigin = `${proto}://${host}`;
  const previewUrl = frontendPreviewUrl(slug, cmsOrigin);

  return <PagePreviewEditor config={config} previewUrl={previewUrl} />;
}
