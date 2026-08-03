/**
 * Align HEADER menu labels/urls with the public site nav.
 * Safe to re-run. Does not delete custom extra items.
 */
import { PrismaClient, MenuLocation } from "@prisma/client";

const prisma = new PrismaClient();

const DEFAULT_HEADER = [
  { label: "หน้าแรก", url: "index.html", sortOrder: 0 },
  { label: "บริการของเรา", url: "services.html", sortOrder: 1 },
  { label: "บทความและความรู้", url: "articles.html", sortOrder: 2 },
  { label: "ข่าวสาร/กิจกรรม", url: "reviews.html", sortOrder: 3 },
  { label: "ติดต่อเรา", url: "contact.html", sortOrder: 4 },
];

async function main() {
  for (const item of DEFAULT_HEADER) {
    const existing = await prisma.menuItem.findFirst({
      where: {
        location: MenuLocation.HEADER,
        parentId: null,
        OR: [{ url: item.url }, { url: `/${item.url}` }],
      },
      orderBy: { sortOrder: "asc" },
    });

    if (existing) {
      await prisma.menuItem.update({
        where: { id: existing.id },
        data: {
          label: item.label,
          url: item.url,
          sortOrder: item.sortOrder,
          isVisible: true,
        },
      });
      console.log(`updated: ${item.url} → ${item.label}`);
    } else {
      await prisma.menuItem.create({
        data: {
          label: item.label,
          url: item.url,
          sortOrder: item.sortOrder,
          location: MenuLocation.HEADER,
          isVisible: true,
        },
      });
      console.log(`created: ${item.url} → ${item.label}`);
    }
  }
  console.log("Header menu labels restored.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
