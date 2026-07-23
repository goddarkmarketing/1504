import { ContentListPage } from "@/components/articles/content-list-page";

export const metadata = { title: "บทความ" };

type Props = {
  searchParams: Promise<{ q?: string; category?: string; status?: string }>;
};

export default function ArticlesListPage({ searchParams }: Props) {
  return (
    <ContentListPage
      kind="ARTICLE"
      title="บทความ"
      description="เพิ่ม แก้ไข หรือลบบทความ — กดแก้ไขเพื่อดูพรีวิวหน้าเว็บแบบ Visual"
      actionHref="/articles/new"
      actionLabel="เพิ่มบทความ"
      editBasePath="/articles"
      categoriesHref="/articles/categories"
      visualHref="/pages/preview/articles"
      visualLabel="แก้ไขหน้าบทความ (Visual)"
      itemLabel="บทความ"
      searchPlaceholder="ค้นหาชื่อบทความ หรือ slug..."
      searchParams={searchParams}
    />
  );
}
