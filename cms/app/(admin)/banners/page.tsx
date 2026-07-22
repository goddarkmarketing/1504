import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/page-header";
import { BannersManager } from "@/components/banners/banners-manager";

export const metadata = { title: "แบนเนอร์" };

export default async function BannersPage() {
  const items = await prisma.banner.findMany({ orderBy: { sortOrder: "asc" } });
  const mediaIds = items.map((i) => i.mediaId).filter(Boolean) as string[];
  const media = mediaIds.length
    ? await prisma.media.findMany({
        where: { id: { in: mediaIds } },
        select: { id: true, url: true },
      })
    : [];
  const mediaMap = Object.fromEntries(media.map((m) => [m.id, m.url]));

  const withUrls = items.map((item) => ({
    ...item,
    mediaUrl: item.mediaId ? mediaMap[item.mediaId] || null : null,
  }));

  return (
    <div className="space-y-6">
      <PageHeader title="แบนเนอร์" description="จัดการแบนเนอร์และสไลด์หน้าแรก" />
      <BannersManager initialItems={withUrls} />
    </div>
  );
}
