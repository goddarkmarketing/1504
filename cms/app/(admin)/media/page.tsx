import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/page-header";
import { MediaLibrary } from "@/components/media/media-library";

export const metadata = { title: "คลังสื่อ" };

export default async function MediaPage() {
  const items = await prisma.media.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      createdBy: { select: { name: true } },
      _count: { select: { articleCovers: true } },
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader title="คลังสื่อ" description="อัปโหลดและจัดการรูปภาพ / ไฟล์สื่อ" />
      <MediaLibrary initialItems={items} />
    </div>
  );
}
