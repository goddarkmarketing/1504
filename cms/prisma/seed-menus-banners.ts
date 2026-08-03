import { PrismaClient, MenuLocation } from "@prisma/client";
import type { MediaMap } from "./seed-media";
import {
  FOOTER_COLUMN_DEFS,
  footerColUrl,
} from "../lib/footer-menu";

export async function seedMenusAndBanners(
  prisma: PrismaClient,
  media: MediaMap
) {
  // Clear and reseed menus for idempotent seed
  await prisma.menuItem.deleteMany({});

  const header = [
    { label: "หน้าแรก", url: "index.html", sortOrder: 0 },
    { label: "บริการของเรา", url: "services.html", sortOrder: 1 },
    { label: "บทความและความรู้", url: "articles.html", sortOrder: 2 },
    { label: "ข่าวสาร/กิจกรรม", url: "reviews.html", sortOrder: 3 },
    { label: "ติดต่อเรา", url: "contact.html", sortOrder: 4 },
  ];

  for (const item of header) {
    await prisma.menuItem.create({
      data: {
        label: item.label,
        url: item.url,
        sortOrder: item.sortOrder,
        location: MenuLocation.HEADER,
        isVisible: true,
      },
    });
  }

  let footerLinkCount = 0;
  for (let i = 0; i < FOOTER_COLUMN_DEFS.length; i++) {
    const def = FOOTER_COLUMN_DEFS[i];
    const parent = await prisma.menuItem.create({
      data: {
        label: def.label,
        url: footerColUrl(def.key),
        sortOrder: i,
        location: MenuLocation.FOOTER,
        isVisible: true,
      },
    });

    for (let j = 0; j < def.links.length; j++) {
      const link = def.links[j];
      await prisma.menuItem.create({
        data: {
          label: link.label,
          url: link.url,
          sortOrder: j,
          location: MenuLocation.FOOTER,
          isVisible: true,
          parentId: parent.id,
        },
      });
      footerLinkCount += 1;
    }
  }

  await prisma.banner.deleteMany({});
  const heroUrl = media["hero-family.png"]?.url || "assets/images/hero-family.png";
  await prisma.banner.create({
    data: {
      title: "วางแผนประกันอย่างมั่นใจกับ KAE Wealth",
      mediaId: media["hero-family.png"]?.id || null,
      linkUrl: "contact.html",
      pageSlug: "home",
      sortOrder: 0,
      isActive: true,
    },
  });

  await prisma.siteSetting.upsert({
    where: { key: "home_banner_image" },
    update: { value: heroUrl },
    create: { key: "home_banner_image", value: heroUrl },
  });

  console.log(
    `  Menus: HEADER ${header.length}, FOOTER ${FOOTER_COLUMN_DEFS.length} cols / ${footerLinkCount} links`
  );
  console.log("  Banners: 1 (home)");
}
