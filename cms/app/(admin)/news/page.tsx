import { ContentListPage } from "@/components/articles/content-list-page";

export const metadata = { title: "ข่าวสาร" };

type Props = {
  searchParams: Promise<{ q?: string; category?: string; status?: string }>;
};

export default function NewsListPage({ searchParams }: Props) {
  return (
    <ContentListPage
      kind="NEWS"
      title="ข่าวสาร"
      description="เพิ่ม แก้ไข หรือลบข่าวสาร/กิจกรรม — กดแก้ไขเพื่อดูพรีวิวหน้าเว็บแบบ Visual"
      actionHref="/news/new"
      actionLabel="เพิ่มข่าวสาร"
      editBasePath="/news"
      categoriesHref="/news/categories"
      visualHref="/pages/preview/reviews"
      visualLabel="แก้ไขหน้าข่าวสาร (Visual)"
      itemLabel="ข่าวสาร"
      searchPlaceholder="ค้นหาชื่อข่าว หรือ slug..."
      searchParams={searchParams}
    />
  );
}
