import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PageSettingsForm } from "@/components/pages/page-settings-form";
import { SectionsManager } from "@/components/pages/sections-manager";
import { StatusBadge } from "@/components/admin/status-badge";
import { Button } from "@/components/ui/button";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const page = await prisma.page.findUnique({ where: { id }, select: { title: true } });
  return { title: page ? `แก้ไข: ${page.title}` : "แก้ไขหน้า" };
}

export default async function EditPagePage({ params }: Props) {
  const { id } = await params;
  const page = await prisma.page.findUnique({
    where: { id },
    include: { sections: { orderBy: { sortOrder: "asc" } } },
  });
  if (!page) notFound();

  const { sections, ...pageData } = page;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost" size="sm">
            <Link href="/pages">
              <ArrowLeft className="h-4 w-4" />
              กลับ
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-semibold text-slate-900">{page.title}</h2>
              <StatusBadge status={page.status} />
            </div>
            <p className="text-sm text-slate-500">/{page.slug}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[340px_1fr]">
        <PageSettingsForm page={pageData} />
        <SectionsManager pageId={page.id} initialSections={sections} />
      </div>
    </div>
  );
}
