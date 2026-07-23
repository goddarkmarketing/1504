import { PrismaClient, PublishStatus } from "@prisma/client";

const prisma = new PrismaClient();

type ArticleSeed = {
  slug: string;
  title: string;
  excerpt: string;
  categorySlug: string;
  imageUrl: string;
  body: string;
};

const articles: ArticleSeed[] = [
  {
    slug: "copayment",
    title: "Copayment คืออะไร? ทำความเข้าใจก่อนซื้อประกันสุขภาพ",
    excerpt:
      "อธิบายเรื่อง Copayment อย่างเข้าใจง่าย พร้อมข้อดีข้อเสียที่ควรรู้ก่อนตัดสินใจเลือกแผนประกันสุขภาพ",
    categorySlug: "health-insurance",
    imageUrl:
      "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=1200&q=80",
    body: `<h2>Copayment คืออะไร?</h2>
<p>Copayment คือข้อตกลงที่ผู้เอาประกันจ่ายค่ารักษาพยาบาลบางส่วนร่วมกับบริษัทประกัน โดยทั่วไปราว 10–30%</p>
<h2>ข้อดีของ Copayment</h2>
<p>เบี้ยประกันมักถูกลง และเหมาะกับผู้ที่มีสุขภาพดี</p>
<h2>สรุป</h2>
<p>ควรเข้าใจเงื่อนไขก่อนตัดสินใจเลือกแผนที่มี Copayment</p>`,
  },
  {
    slug: "life-choice",
    title: "ประกันชีวิตแบบไหนเหมาะกับคุณ? เลือกอย่างไรให้คุ้มค่า",
    excerpt: "เปรียบเทียบประกันชีวิตแบบต่างๆ เพื่อเลือกแผนที่เหมาะกับวัยและรายได้ของคุณ",
    categorySlug: "life-insurance",
    imageUrl:
      "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=1200&q=80",
    body: `<h2>ทำไมต้องมีประกันชีวิต?</h2>
<p>ประกันชีวิตช่วยสร้างความมั่นคงให้ครอบครัวเมื่อเกิดเหตุไม่คาดคิด</p>
<h2>เลือกอย่างไรให้เหมาะกับวัย</h2>
<p>วัยทำงานเน้นคุ้มครอง วัยมีครอบครัวเน้นมรดก วัยใกล้เกษียณเน้นการออม</p>
<h2>สรุป</h2>
<p>ปรึกษาผู้เชี่ยวชาญเพื่อออกแบบแผนที่สอดคล้องกับเป้าหมายของคุณ</p>`,
  },
  {
    slug: "retire-planning",
    title: "วางแผนเกษียณอย่างไรให้พอ? เริ่มต้นวันนี้ดีกว่าพรุ่งนี้",
    excerpt: "แนวทางการออมและลงทุนเพื่อเตรียมพร้อมสู่วัยเกษียณอย่างมั่นคง",
    categorySlug: "financial-planning",
    imageUrl:
      "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=1200&q=80",
    body: `<h2>ทำไมต้องวางแผนเกษียณตั้งแต่วันนี้?</h2>
<p>ยิ่งเริ่มออมเร็ว เงินจะทำงานให้นานขึ้นผ่านดอกเบี้ยทบต้น</p>
<h2>ช่องทางการออมและลงทุน</h2>
<p>ประกันบำนาญ ประกันออมทรัพย์ และกองทุนรวมสามารถผสมผสานกันได้</p>
<h2>สรุป</h2>
<p>เกษียณอย่างมีความสุขเริ่มจากการวางแผนวันนี้</p>`,
  },
  {
    slug: "tax-deduction",
    title: "ลดหย่อนภาษีจากประกันชีวิต ทำอย่างไรให้ได้สูงสุด",
    excerpt:
      "เคล็ดลับการใช้สิทธิลดหย่อนภาษีจากประกันชีวิตและประกันสุขภาพอย่างถูกต้อง",
    categorySlug: "financial-planning",
    imageUrl:
      "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1200&q=80",
    body: `<h2>สิทธิลดหย่อนภาษีจากประกัน</h2>
<p>ประกันชีวิตและประกันสุขภาพช่วยลดภาระภาษีได้ตามเงื่อนไขกรมสรรพากร</p>
<h2>วิธีใช้สิทธิให้คุ้ม</h2>
<p>วางแผนเบี้ยรายปีให้สอดคล้องกับฐานภาษีและเป้าหมายความคุ้มครอง</p>
<h2>สรุป</h2>
<p>ปรึกษาที่ปรึกษาเพื่อเลือกแผนที่ทั้งคุ้มครองและลดภาษีได้จริง</p>`,
  },
  {
    slug: "car-insurance",
    title: "ประกันรถยนต์ชั้น 1, 2+, 3+ เลือกแบบไหนดี?",
    excerpt:
      "เปรียบเทียบความคุ้มครองและเบี้ยประกันแต่ละชั้น เพื่อเลือกให้เหมาะกับการใช้งาน",
    categorySlug: "life-insurance",
    imageUrl:
      "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=1200&q=80",
    body: `<h2>ประกันชั้น 1 คืออะไร?</h2>
<p>คุ้มครองครอบคลุมทั้งคู่กรณีและรถเรา รวมถึงไฟไหม้และน้ำท่วมตามเงื่อนไข</p>
<h2>ชั้น 2+ และ 3+</h2>
<p>เหมาะกับรถอายุมากหรือผู้ที่ต้องการประหยัดเบี้ยแต่ยังมีคู่กรณี</p>
<h2>สรุป</h2>
<p>เลือกตามอายุรถ ความเสี่ยง และงบประมาณของคุณ</p>`,
  },
  {
    slug: "home-fire-cover",
    title: "ประกันบ้านและอัคคีภัย คุ้มครองอะไรบ้าง?",
    excerpt:
      "ทำความเข้าใจความคุ้มครองบ้าน ที่อยู่อาศัย และทรัพย์สินจากไฟไหม้ ภัยธรรมชาติ",
    categorySlug: "life-insurance",
    imageUrl:
      "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1200&q=80",
    body: `<h2>ทำไมต้องมีประกันบ้าน?</h2>
<p>บ้านเป็นสินทรัพย์สำคัญ การคุ้มครองช่วยลดความเสี่ยงจากเหตุไม่คาดคิด</p>
<h2>ความคุ้มครองหลัก</h2>
<p>ไฟไหม้ ฟ้าผ่า ระเบิด และภัยธรรมชาติตามเงื่อนไขกรมธรรม์</p>
<h2>สรุป</h2>
<p>ตรวจมูลค่าทรัพย์สินและเงื่อนไขก่อนเลือกแผนที่เหมาะสม</p>`,
  },
  {
    slug: "health-checkup-tips",
    title: "ตรวจสุขภาพประจำปี จำเป็นแค่ไหนก่อนซื้อประกัน?",
    excerpt:
      "คำแนะนำเรื่องการตรวจสุขภาพและการเตรียมตัวก่อนสมัครประกันสุขภาพ",
    categorySlug: "health-insurance",
    imageUrl:
      "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=1200&q=80",
    body: `<h2>ทำไมบริษัทประกันถึงขอผลตรวจ?</h2>
<p>เพื่อประเมินความเสี่ยงและกำหนดเงื่อนไขความคุ้มครองอย่างเป็นธรรม</p>
<h2>เตรียมตัวอย่างไร?</h2>
<p>งดอาหารตามแพทย์แนะนำ และเตรียมประวัติการรักษาให้ครบ</p>
<h2>สรุป</h2>
<p>การตรวจสุขภาพช่วยให้คุณได้แผนที่ตรงกับสภาพจริงมากขึ้น</p>`,
  },
  {
    slug: "family-protection",
    title: "วางแผนคุ้มครองครอบครัวอย่างไรให้ครบทุกช่วงชีวิต",
    excerpt:
      "แนวทางออกแบบความคุ้มครองชีวิต สุขภาพ และการออมสำหรับทั้งครอบครัว",
    categorySlug: "life-insurance",
    imageUrl:
      "https://images.unsplash.com/photo-1511895426328-dc8714191300?w=1200&q=80",
    body: `<h2>คุ้มครองครอบครัวเริ่มจากอะไร?</h2>
<p>ประเมินรายได้ ภาระหนี้ และเป้าหมายของสมาชิกในบ้าน</p>
<h2>แผนที่ควรมี</h2>
<p>ประกันชีวิตหลัก ประกันสุขภาพ และแผนออมเพื่อการศึกษาหรือเกษียณ</p>
<h2>สรุป</h2>
<p>แผนที่ดีคือแผนที่ปรับได้ตามช่วงชีวิตของครอบครัว</p>`,
  },
];

async function main() {
  const admin = await prisma.user.findFirst({
    where: { role: "ADMIN" },
    orderBy: { createdAt: "asc" },
  });
  if (!admin) throw new Error("ไม่พบ ADMIN");

  const cats = await prisma.category.findMany({ where: { type: "ARTICLE" } });
  const categoryIds = Object.fromEntries(cats.map((c) => [c.slug, c.id]));

  for (const item of articles) {
    let media = await prisma.media.findFirst({
      where: { url: item.imageUrl },
    });
    if (!media) {
      media = await prisma.media.create({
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
    }

    await prisma.article.upsert({
      where: { slug: item.slug },
      update: {
        title: item.title,
        excerpt: item.excerpt,
        body: item.body,
        kind: "ARTICLE",
        status: PublishStatus.PUBLISHED,
        publishedAt: new Date(),
        categoryId: categoryIds[item.categorySlug] || null,
        coverMediaId: media.id,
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
        kind: "ARTICLE",
        status: PublishStatus.PUBLISHED,
        publishedAt: new Date(),
        categoryId: categoryIds[item.categorySlug] || null,
        coverMediaId: media.id,
        authorId: admin.id,
        updatedById: admin.id,
        metaTitle: item.title,
        metaDescription: item.excerpt,
      },
    });
  }

  const count = await prisma.article.count({ where: { kind: "ARTICLE" } });
  console.log(`Updated ARTICLE covers/items: ${count}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
