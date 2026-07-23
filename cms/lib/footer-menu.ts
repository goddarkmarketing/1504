import type { MenuItem, PrismaClient } from "@prisma/client";

export type FooterColumnKey = "office" | "plans" | "services" | "customer";

export type FooterLinkInput = {
  id?: string;
  label: string;
  url: string;
  sortOrder: number;
  isVisible: boolean;
};

export type FooterColumnDef = {
  key: FooterColumnKey;
  label: string;
  links: Array<{ label: string; url: string }>;
};

export const FOOTER_COLUMN_DEFS: FooterColumnDef[] = [
  {
    key: "office",
    label: "สำนักงานตัวแทน",
    links: [
      { label: "หน้าแรก", url: "index.html" },
      { label: "เกี่ยวกับเรา", url: "services.html" },
      { label: "แผนประกัน", url: "services.html" },
      { label: "บทความ / ผลิตภัณฑ์", url: "articles.html" },
      { label: "แนะนำอาชีพ", url: "reviews.html" },
      { label: "ข่าวและกิจกรรม", url: "reviews.html" },
      { label: "รีวิวเคลม", url: "reviews.html" },
      { label: "ติดต่อสอบถาม", url: "contact.html" },
    ],
  },
  {
    key: "plans",
    label: "แผนประกันแนะนำ",
    links: [
      { label: "ลดหย่อนภาษี แบบสั้น", url: "services.html" },
      { label: "ไลฟ์เวิร์ส เวลท์ ฟิต 99/99", url: "services.html" },
      { label: "สุขภาพ วัยทำงาน", url: "services.html" },
      { label: "INFINITE", url: "services.html" },
      { label: "เลกาซี่ ฟิต รีเทิร์น 99/10", url: "services.html" },
      { label: "ยูนิเวอร์แซลไลฟ์", url: "services.html" },
      { label: "ดูแผนทั้งหมด →", url: "services.html" },
    ],
  },
  {
    key: "services",
    label: "สนใจบริการ",
    links: [
      { label: "สนใจทำประกันชีวิต", url: "contact.html" },
      { label: "สนใจเป็นตัวแทน", url: "contact.html" },
      { label: "ติดต่อสอบถามทั่วไป", url: "contact.html" },
      { label: "เกียรติประวัติ MDRT", url: "contact.html" },
    ],
  },
  {
    key: "customer",
    label: "บริการลูกค้าไทยประกันชีวิต",
    links: [
      { label: "สิทธิพิเศษ", url: "#" },
      { label: "ไทยประกันชีวิต iService", url: "#" },
      { label: "แคร์เซ็นเตอร์ (CSC)", url: "#" },
      { label: "ฮอตไลน์ 1124", url: "#" },
      { label: "เมดิแคร์ / ฮอตเคลม", url: "#" },
      { label: "โรงพยาบาลคู่สัญญา", url: "#" },
    ],
  },
];

export function footerColUrl(key: FooterColumnKey) {
  return `#col:${key}`;
}

export function parseFooterColKey(url: string): FooterColumnKey | null {
  const m = String(url || "").match(/^#col:(office|plans|services|customer)$/);
  return (m?.[1] as FooterColumnKey) || null;
}

export function footerPartId(key: FooterColumnKey) {
  return `footer-col-${key}`;
}

export function parseFooterPartId(part: string | null): FooterColumnKey | null {
  if (!part) return null;
  const m = part.match(/^footer-col-(office|plans|services|customer)$/);
  return (m?.[1] as FooterColumnKey) || null;
}

export type FooterColumnTree = {
  id: string;
  key: FooterColumnKey;
  label: string;
  sortOrder: number;
  links: Array<{
    id: string;
    label: string;
    url: string;
    sortOrder: number;
    isVisible: boolean;
  }>;
};

export function buildFooterColumnTree(items: MenuItem[]): FooterColumnTree[] {
  const roots = items
    .filter((i) => !i.parentId)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return FOOTER_COLUMN_DEFS.map((def, index) => {
    const root =
      roots.find((r) => parseFooterColKey(r.url) === def.key) || roots[index];
    const children = root
      ? items
          .filter((i) => i.parentId === root.id)
          .sort((a, b) => a.sortOrder - b.sortOrder)
      : [];

    return {
      id: root?.id || "",
      key: def.key,
      label: root?.label || def.label,
      sortOrder: root?.sortOrder ?? index,
      links: children.map((c) => ({
        id: c.id,
        label: c.label,
        url: c.url,
        sortOrder: c.sortOrder,
        isVisible: c.isVisible,
      })),
    };
  }).filter((col) => Boolean(col.id));
}

/** Ensure FOOTER menus use the 4-column parent/child structure. */
export async function ensureFooterMenuColumns(prisma: PrismaClient) {
  const existing = await prisma.menuItem.findMany({
    where: { location: "FOOTER" },
    orderBy: { sortOrder: "asc" },
  });

  const hasColumns = existing.some(
    (i) => !i.parentId && parseFooterColKey(i.url)
  );

  if (hasColumns) {
    return buildFooterColumnTree(existing);
  }

  const flatLinks = existing.filter((i) => !i.parentId);

  await prisma.menuItem.deleteMany({ where: { location: "FOOTER" } });

  const created: MenuItem[] = [];

  for (let i = 0; i < FOOTER_COLUMN_DEFS.length; i++) {
    const def = FOOTER_COLUMN_DEFS[i];
    const parent = await prisma.menuItem.create({
      data: {
        label: def.label,
        url: footerColUrl(def.key),
        location: "FOOTER",
        sortOrder: i,
        isVisible: true,
        parentId: null,
      },
    });
    created.push(parent);

    const links =
      i === 0 && flatLinks.length > 0
        ? flatLinks.map((l) => ({ label: l.label, url: l.url }))
        : def.links;

    for (let j = 0; j < links.length; j++) {
      const link = links[j];
      const child = await prisma.menuItem.create({
        data: {
          label: link.label,
          url: link.url,
          location: "FOOTER",
          sortOrder: j,
          isVisible: true,
          parentId: parent.id,
        },
      });
      created.push(child);
    }
  }

  return buildFooterColumnTree(created);
}
