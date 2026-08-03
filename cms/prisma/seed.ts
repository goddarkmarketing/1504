import { PrismaClient, Role, PublishStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
import { seedMedia } from "./seed-media";
import { seedHomePage } from "./seed-home";
import { seedSitePages } from "./seed-pages";
import { seedMenusAndBanners } from "./seed-menus-banners";
import { seedNewsArticles } from "./seed-news";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@kae.local").trim();
  const adminPassword = (process.env.ADMIN_PASSWORD || "Admin@1234").trim();
  const adminName = (process.env.ADMIN_NAME || "KAE Admin").trim();
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: adminName,
      // Only reset password when explicitly asked on hosting re-seed
      ...(process.env.ADMIN_RESET_PASSWORD === "1"
        ? { passwordHash }
        : {}),
    },
    create: {
      name: adminName,
      email: adminEmail,
      passwordHash,
      role: Role.ADMIN,
    },
  });

  const media = await seedMedia(prisma, admin.id);
  const home = await seedHomePage(prisma, admin.id, media);
  await seedSitePages(prisma, admin.id, media);
  await seedMenusAndBanners(prisma, media);

  const contacts = [
    { key: "phone", label: "โทรศัพท์", value: "088-150-9596", isPublic: true },
    { key: "line", label: "LINE OA", value: "@377oddcr", isPublic: true },
    { key: "email", label: "อีเมล", value: "contact@kaewealth.com", isPublic: true },
    { key: "address", label: "ที่อยู่", value: "กรุงเทพมหานคร", isPublic: true },
  ];

  for (const contact of contacts) {
    await prisma.contactInfo.upsert({
      where: { key: contact.key },
      update: {
        label: contact.label,
        value: contact.value,
        isPublic: contact.isPublic,
      },
      create: contact,
    });
  }

  const settings = [
    { key: "site_name", value: "KAE Wealth & Insurance Center" },
    { key: "site_url", value: "https://goddarkmarketing.github.io/1504" },
    { key: "line_url", value: "https://line.me/ti/p/@377oddcr" },
    { key: "facebook_url", value: "https://www.facebook.com/thailifepage" },
    { key: "footer_text", value: "KAE Wealth & Insurance Center" },
    {
      key: "footer_agent",
      value: {
        title: "ติดต่อตัวแทน",
        name: "กมลวรรณ นันทเสน",
        role: "ตัวแทนประกันชีวิต",
        company: "ไทยประกันชีวิต จำกัด (มหาชน)",
        phone: "088-150-9596",
        license: "6501048470",
        socials: [
          {
            id: "social-fb",
            icon: "facebook",
            url: "https://www.facebook.com/thailifepage",
          },
          {
            id: "social-line",
            icon: "line",
            url: "https://line.me/ti/p/@377oddcr",
          },
          {
            id: "social-email",
            icon: "email",
            url: "kae.wealth@gmail.com",
          },
        ],
      },
    },
  ];

  for (const setting of settings) {
    await prisma.siteSetting.upsert({
      where: { key: setting.key },
      update: { value: setting.value },
      create: setting,
    });
  }

  const categories = [
    { name: "ประกันชีวิต", slug: "life-insurance" },
    { name: "ประกันสุขภาพ", slug: "health-insurance" },
    { name: "วางแผนการเงิน", slug: "financial-planning" },
  ];

  const categoryIds: Record<string, string> = {};
  for (const category of categories) {
    const row = await prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name, type: "ARTICLE" },
      create: { ...category, type: "ARTICLE" },
    });
    categoryIds[category.slug] = row.id;
  }

  const newsCategories = [
    { name: "กิจกรรม", slug: "news-events" },
    { name: "ข่าวสาร", slug: "news-updates" },
    { name: "รางวัล", slug: "news-awards" },
    { name: "แนะนำอาชีพ", slug: "news-career" },
  ];
  for (const category of newsCategories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name, type: "NEWS" },
      create: { ...category, type: "NEWS" },
    });
  }

  const { seedPlans } = await import("./seed-plans");
  for (const plan of seedPlans) {
    await prisma.plan.upsert({
      where: { slug: plan.slug },
      update: {
        title: plan.title,
        excerpt: plan.excerpt,
        group: plan.group,
        categoryKey: plan.categoryKey,
        tagLabel: plan.tagLabel,
        tagColor: plan.tagColor,
        pageUrl: plan.pageUrl,
        imageUrl: plan.imageUrl,
        consultType: plan.consultType,
        sortOrder: plan.sortOrder,
        stats: plan.stats,
        highlights: plan.highlights,
        status: PublishStatus.PUBLISHED,
        isVisible: true,
        metaTitle: plan.title,
        metaDescription: plan.excerpt,
      },
      create: {
        ...plan,
        status: PublishStatus.PUBLISHED,
        isVisible: true,
        metaTitle: plan.title,
        metaDescription: plan.excerpt,
      },
    });
  }

  const sampleArticles = [
    {
      slug: "copayment",
      title: "Copayment คืออะไร? ทำความเข้าใจก่อนซื้อประกันสุขภาพ",
      excerpt:
        "อธิบายเรื่อง Copayment อย่างเข้าใจง่าย พร้อมข้อดีข้อเสียที่ควรรู้ก่อนตัดสินใจเลือกแผนประกันสุขภาพ",
      categorySlug: "health-insurance",
      body: `<h2>Copayment คืออะไร?</h2>
<p>Copayment หรือ "โคเพย์เมนต์" คือ ข้อตกลงในกรมธรรม์ประกันสุขภาพที่ <strong>ผู้เอาประกันตกลงจ่ายค่ารักษาพยาบาลบางส่วนร่วมกับบริษัทประกัน</strong> โดยทั่วไปจะอยู่ที่ 10-30% ของค่ารักษาพยาบาลที่เกิดขึ้นจริง</p>
<h2>ข้อดีของ Copayment</h2>
<p>เบี้ยประกันมักถูกลง 20-40% เหมาะกับคนสุขภาพดีที่ไม่ค่อยเข้ารักษา และสามารถเลือกวงเงินคุ้มครองที่สูงขึ้นได้ด้วยเบี้ยเท่าเดิม</p>
<h2>สรุป</h2>
<p>Copayment เป็นตัวเลือกที่ดีหากต้องการประหยัดเบี้ยและมีสุขภาพแข็งแรง แต่ต้องเข้าใจเงื่อนไขก่อนตัดสินใจ</p>`,
    },
    {
      slug: "life-choice",
      title: "ประกันชีวิตแบบไหนเหมาะกับคุณ? เลือกอย่างไรให้คุ้มค่า",
      excerpt: "เปรียบเทียบประกันชีวิตแบบต่างๆ เพื่อเลือกแผนที่เหมาะกับวัยและรายได้ของคุณ",
      categorySlug: "life-insurance",
      body: `<h2>ทำไมต้องมีประกันชีวิต?</h2>
<p>ประกันชีวิตช่วยสร้างความมั่นคงให้ครอบครัวเมื่อเกิดเหตุไม่คาดคิด ทั้งคุ้มครองชีวิต สร้างมรดก และวางแผนการเงินระยะยาว</p>
<h2>เลือกอย่างไรให้เหมาะกับวัย</h2>
<p>วัยทำงานเน้นคุ้มครองชีวิตและสุขภาพ วัยมีครอบครัวเพิ่มการวางแผนมรดก วัยใกล้เกษียณเน้นการออมและสร้างรายได้หลังเกษียณ</p>
<h2>สรุป</h2>
<p>ไม่มีแผนเดียวที่ดีที่สุดสำหรับทุกคน ควรประเมินรายได้และเป้าหมายระยะยาว แล้วปรึกษาผู้เชี่ยวชาญ</p>`,
    },
    {
      slug: "retire-planning",
      title: "วางแผนเกษียณอย่างไรให้พอ? เริ่มต้นวันนี้ดีกว่าพรุ่งนี้",
      excerpt: "แนวทางการออมและลงทุนเพื่อเตรียมพร้อมสู่วัยเกษียณอย่างมั่นคง",
      categorySlug: "financial-planning",
      body: `<h2>ทำไมต้องวางแผนเกษียณตั้งแต่วันนี้?</h2>
<p>ยิ่งเริ่มออมเร็ว เงินจะทำงานให้นานขึ้นผ่านดอกเบี้ยทบต้น การรอจนใกล้เกษียณจะต้องออมมากกว่าและเสี่ยงไม่ทันเป้าหมาย</p>
<h2>ช่องทางการออมและลงทุน</h2>
<p>ประกันบำนาญ ประกันออมทรัพย์ กองทุนรวม และการลงทุนอื่นๆ สามารถผสมผสานกันได้</p>
<h2>สรุป</h2>
<p>เกษียณอย่างมีความสุขเริ่มจากการวางแผนวันนี้ ปรึกษาผู้เชี่ยวชาญเพื่อออกแบบแผนที่สอดคล้องกับเป้าหมายของคุณ</p>`,
    },
  ];

  for (const article of sampleArticles) {
    await prisma.article.upsert({
      where: { slug: article.slug },
      update: {
        title: article.title,
        excerpt: article.excerpt,
        body: article.body,
        kind: "ARTICLE",
        status: PublishStatus.PUBLISHED,
        publishedAt: new Date(),
        categoryId: categoryIds[article.categorySlug],
        authorId: admin.id,
        updatedById: admin.id,
      },
      create: {
        slug: article.slug,
        title: article.title,
        excerpt: article.excerpt,
        body: article.body,
        kind: "ARTICLE",
        status: PublishStatus.PUBLISHED,
        publishedAt: new Date(),
        categoryId: categoryIds[article.categorySlug],
        authorId: admin.id,
        updatedById: admin.id,
        metaTitle: article.title,
        metaDescription: article.excerpt,
      },
    });
  }

  await seedNewsArticles(prisma);

  await prisma.activityLog.create({
    data: {
      userId: admin.id,
      action: "SEED",
      entityType: "System",
      entityId: home.id,
      meta: { message: "CMS seed with media, home sections, articles, plans" },
    },
  });

  console.log("Seed OK");
  console.log(`  Admin: ${adminEmail} / ${adminPassword}`);
  console.log("  Media files:", Object.keys(media).length);
  console.log("  Home page:", home.slug);
  console.log("  Published articles:", sampleArticles.map((a) => a.slug).join(", "));
  console.log("  Published plans:", seedPlans.length);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
