import { PrismaClient, PublishStatus } from "@prisma/client";

const prisma = new PrismaClient();

type SeedNews = {
  slug: string;
  title: string;
  excerpt: string;
  categorySlug: string;
  body: string;
  imageUrl?: string;
};

function sectionsToBody(
  sections: { h: string; p: string }[]
): string {
  return sections
    .map(
      (s, i) =>
        `<h2 id="section-${i + 1}">${s.h}</h2><p>${s.p}</p>`
    )
    .join("");
}

const sampleNews: SeedNews[] = [
  {
    slug: "news-seminar-family-new",
    title: "สัมมนาเรื่องการวางแผนประกันชีวิตสำหรับครอบครัวยุคใหม่",
    excerpt:
      "กิจกรรมแชร์ความรู้เรื่องประกันและการวางแผนการเงิน พร้อมตอบคำถามแบบสดๆ",
    categorySlug: "news-events",
    imageUrl:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80",
    body: sectionsToBody([
      {
        h: "ภาพรวมกิจกรรม",
        p: "KAE Wealth & Insurance Center จัดสัมมนาพิเศษสำหรับครอบครัวยุคใหม่ เพื่อช่วยให้เข้าใจการวางแผนประกันชีวิตและการเงินอย่างเป็นระบบ",
      },
      {
        h: "ไฮไลท์จากงาน",
        p: "ภายในงานมีการแชร์เคสจริงจากลูกค้า การวิเคราะห์ความต้องการครอบครัว และ Q&A กับทีมที่ปรึกษา",
      },
      {
        h: "สรุป",
        p: "ติดตามกิจกรรมครั้งถัดไปได้ที่หน้าข่าวสาร หรือติดต่อทีมงานโดยตรง",
      },
    ]),
  },
  {
    slug: "news-policy-june",
    title: "พิธีมอบกรมธรรม์ให้ลูกค้าใหม่ประจำเดือนมิถุนายน",
    excerpt:
      "บรรยากาศอบอุ่นในการมอบกรมธรรม์และให้คำปรึกษาต่อเนื่องหลังการทำประกัน",
    categorySlug: "news-updates",
    imageUrl:
      "https://images.unsplash.com/photo-1521791136064-7986c2920216?w=1200&q=80",
    body: sectionsToBody([
      {
        h: "พิธีมอบกรมธรรม์",
        p: "ทีม KAE จัดพิธีมอบกรมธรรม์ให้ลูกค้าใหม่ประจำเดือนมิถุนายนอย่างเป็นทางการ",
      },
      {
        h: "การดูแลหลังขาย",
        p: "ทีมที่ปรึกษาอธิบายความคุ้มครอง วิธีการเคลม และช่องทางติดต่อฉุกเฉินให้ลูกค้าเข้าใจครบถ้วน",
      },
    ]),
  },
  {
    slug: "news-booth-free",
    title: "เปิดบูธให้คำปรึกษาด้านประกันและการเงิน ฟรี!",
    excerpt:
      "พบกับทีมที่ปรึกษาเพื่อรับคำแนะนำเรื่องประกันชีวิต สุขภาพ และการออม",
    categorySlug: "news-events",
    imageUrl:
      "https://images.unsplash.com/photo-1556761175-b413da4baf72?w=1200&q=80",
    body: sectionsToBody([
      {
        h: "บูธให้คำปรึกษาฟรี",
        p: "เปิดบูธให้คำปรึกษาด้านประกันและการเงินโดยไม่มีค่าใช้จ่าย",
      },
      {
        h: "สรุป",
        p: "ติดตามกิจกรรมบูธครั้งถัดไปได้ที่หน้าข่าวสารและกิจกรรม",
      },
    ]),
  },
  {
    slug: "news-thailife-award",
    title: "รับรางวัลผลงานดีเด่นประจำปีจากไทยประกันชีวิต",
    excerpt:
      "ความภาคภูมิใจจากผลงานการดูแลลูกค้าและการบริการที่เป็นเลิศตลอดปี",
    categorySlug: "news-awards",
    imageUrl:
      "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=1200&q=80",
    body: sectionsToBody([
      {
        h: "รับรางวัลผลงานดีเด่น",
        p: "KAE Wealth & Insurance Center ได้รับรางวัลผลงานดีเด่นประจำปีจากไทยประกันชีวิต",
      },
      {
        h: "สรุป",
        p: "ขอบคุณลูกค้าทุกท่านที่ไว้วางใจ เราจะดูแลคุณต่อไป",
      },
    ]),
  },
  {
    slug: "news-team-claim-training",
    title: "อบรมพัฒนาทีมงานด้านบริการลูกค้าและการเคลม",
    excerpt:
      "ยกระดับทักษะทีมงานเพื่อดูแลลูกค้าได้อย่างมืออาชีพและครบวงจร",
    categorySlug: "news-updates",
    imageUrl:
      "https://images.unsplash.com/photo-1552664730-d307ca884978?w=1200&q=80",
    body: sectionsToBody([
      {
        h: "การอบรมทีมงาน",
        p: "ทีมงานเข้าร่วมอบรมทักษะด้านบริการลูกค้าและการเคลมประกัน",
      },
      {
        h: "สรุป",
        p: "การลงทุนในการพัฒนาทีมงานคือการลงทุนในคุณภาพบริการ",
      },
    ]),
  },
  {
    slug: "career-how-to-start",
    title: "เริ่มต้นอาชีพที่ปรึกษาประกันชีวิตอย่างไร?",
    excerpt:
      "แนะนำเส้นทางเริ่มต้นสำหรับผู้ที่สนใจอาชีพที่ปรึกษาประกันชีวิต",
    categorySlug: "news-career",
    imageUrl:
      "https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=1200&q=80",
    body: sectionsToBody([
      {
        h: "เริ่มต้นอย่างไร",
        p: "อาชีพที่ปรึกษาประกันชีวิตเปิดโอกาสให้สร้างรายได้และช่วยเหลือผู้อื่นไปพร้อมกัน",
      },
      {
        h: "สรุป",
        p: "หากสนใจร่วมงาน ติดต่อทีม KAE เพื่อรับคำปรึกษาเส้นทางอาชีพได้ฟรี",
      },
    ]),
  },
  {
    slug: "career-why-interesting",
    title: "ทำไมอาชีพที่ปรึกษาประกันถึงน่าสนใจ?",
    excerpt:
      "โอกาสเติบโต รายได้ไม่จำกัด และความหมายของการช่วยวางแผนชีวิตคนอื่น",
    categorySlug: "news-career",
    imageUrl:
      "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=1200&q=80",
    body: sectionsToBody([
      {
        h: "ทำไมน่าสนใจ",
        p: "อาชีพนี้ให้ทั้งอิสระในการทำงาน โอกาสเติบโต และความภาคภูมิใจในการช่วยเหลือลูกค้า",
      },
      {
        h: "สรุป",
        p: "พร้อมเริ่มต้นไหม? ปรึกษาทีมงานของเราได้ทุกวันทำการ",
      },
    ]),
  },
  {
    slug: "career-skills-needed",
    title: "ทักษะที่จำเป็นสำหรับที่ปรึกษาประกันมืออาชีพ",
    excerpt:
      "ทักษะการสื่อสาร การวิเคราะห์ และการสร้างความสัมพันธ์ที่ช่วยให้ประสบความสำเร็จ",
    categorySlug: "news-career",
    imageUrl:
      "https://images.unsplash.com/photo-1552664730-d307ca884978?w=1200&q=80",
    body: sectionsToBody([
      {
        h: "ทักษะสำคัญ",
        p: "การฟังอย่างตั้งใจ การสื่อสารชัดเจน และการวิเคราะห์ความต้องการของลูกค้าเป็นหัวใจของงาน",
      },
      {
        h: "สรุป",
        p: "ทักษะเหล่านี้ฝึกได้ ทีม KAE พร้อมโค้ชและสนับสนุนตลอดเส้นทาง",
      },
    ]),
  },
  {
    slug: "career-income-growth",
    title: "โอกาสเติบโตรายได้ในสายงานที่ปรึกษาประกัน",
    excerpt:
      "เข้าใจโครงสร้างรายได้และเส้นทางเติบโตในอาชีพที่ปรึกษาประกันชีวิต",
    categorySlug: "news-career",
    imageUrl:
      "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=1200&q=80",
    body: sectionsToBody([
      {
        h: "โครงสร้างรายได้",
        p: "รายได้มาจากค่าคอมมิชชั่นและโบนัสตามผลงาน มีโอกาสเติบโตตามความสามารถ",
      },
      {
        h: "สรุป",
        p: "สนใจรายละเอียดเพิ่มเติม นัดคุยกับทีมสรรหาของเราได้เลย",
      },
    ]),
  },
];

async function seedNewsArticles(client: PrismaClient) {
  const admin = await client.user.findFirst({
    where: { role: "ADMIN" },
    orderBy: { createdAt: "asc" },
  });
  if (!admin) throw new Error("ไม่พบผู้ใช้ ADMIN — รัน seed หลักก่อน");

  const newsCats = [
    { slug: "news-events", name: "กิจกรรม" },
    { slug: "news-updates", name: "ข่าวสาร" },
    { slug: "news-awards", name: "รางวัล" },
    { slug: "news-career", name: "แนะนำอาชีพ" },
  ];

  const categoryIds: Record<string, string> = {};
  for (const cat of newsCats) {
    const row = await client.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, type: "NEWS" },
      create: { name: cat.name, slug: cat.slug, type: "NEWS" },
    });
    categoryIds[cat.slug] = row.id;
  }

  for (const item of sampleNews) {
    await client.article.upsert({
      where: { slug: item.slug },
      update: {
        title: item.title,
        excerpt: item.excerpt,
        body: item.body,
        kind: "NEWS",
        status: PublishStatus.PUBLISHED,
        publishedAt: new Date(),
        categoryId: categoryIds[item.categorySlug],
        authorId: admin.id,
        updatedById: admin.id,
        metaTitle: item.title,
        metaDescription: item.excerpt,
      },
      create: {
        slug: item.slug,
        title: item.title,
        excerpt: item.excerpt,
        body: item.body,
        kind: "NEWS",
        status: PublishStatus.PUBLISHED,
        publishedAt: new Date(),
        categoryId: categoryIds[item.categorySlug],
        authorId: admin.id,
        updatedById: admin.id,
        metaTitle: item.title,
        metaDescription: item.excerpt,
      },
    });
  }

  for (const item of sampleNews) {
    if (!item.imageUrl) continue;
    const article = await client.article.findUnique({
      where: { slug: item.slug },
      select: { id: true, coverMediaId: true },
    });
    if (!article || article.coverMediaId) continue;

    const media = await client.media.create({
      data: {
        url: item.imageUrl,
        alt: item.title,
        filename: `${item.slug}.jpg`,
        originalName: `${item.slug}.jpg`,
        mimeType: "image/jpeg",
        size: 0,
        createdById: admin.id,
      },
    });
    await client.article.update({
      where: { id: article.id },
      data: { coverMediaId: media.id },
    });
  }

  const newsCount = await client.article.count({ where: { kind: "NEWS" } });
  console.log(`Seeded NEWS articles: ${newsCount}`);
  console.log(
    "Categories:",
    newsCats.map((c) => c.name).join(", ")
  );
}

export { seedNewsArticles };

async function main() {
  await seedNewsArticles(prisma);
}

const invokedDirectly = /seed-news\.(ts|js|mjs|cjs)$/i.test(
  String(process.argv[1] || "").replace(/\\/g, "/")
);

if (invokedDirectly) {
  main()
    .catch((e) => {
      console.error(e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
