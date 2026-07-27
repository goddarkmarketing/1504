import { PrismaClient, PublishStatus, SectionType } from "@prisma/client";
import type { MediaMap } from "./seed-media";

function m(media: MediaMap, name: string) {
  return media[name]?.url || `assets/images/${name}`;
}

type SectionInput = {
  type: SectionType;
  title?: string | null;
  subtitle?: string | null;
  body?: string | null;
  sortOrder: number;
  settings?: Record<string, unknown>;
};

async function upsertPageWithSections(
  prisma: PrismaClient,
  adminId: string,
  page: {
    slug: string;
    title: string;
    seoTitle?: string;
    seoDescription?: string;
  },
  sections: SectionInput[]
) {
  const row = await prisma.page.upsert({
    where: { slug: page.slug },
    update: {
      title: page.title,
      status: PublishStatus.PUBLISHED,
      seoTitle: page.seoTitle || page.title,
      seoDescription: page.seoDescription || null,
      updatedById: adminId,
    },
    create: {
      slug: page.slug,
      title: page.title,
      status: PublishStatus.PUBLISHED,
      seoTitle: page.seoTitle || page.title,
      seoDescription: page.seoDescription || null,
      createdById: adminId,
      updatedById: adminId,
    },
  });

  await prisma.section.deleteMany({ where: { pageId: row.id } });

  for (const section of sections) {
    await prisma.section.create({
      data: {
        pageId: row.id,
        type: section.type,
        title: section.title ?? null,
        subtitle: section.subtitle ?? null,
        body: section.body ?? null,
        settings: (section.settings ?? undefined) as never,
        sortOrder: section.sortOrder,
        isVisible: true,
        updatedById: adminId,
      },
    });
  }

  console.log(`  Page ${page.slug}: ${sections.length} sections`);
  return row;
}

const sharedCta = (media: MediaMap, title: string, subtitle: string) => ({
  type: SectionType.CTA,
  title,
  subtitle,
  sortOrder: 99,
  settings: {
    avatarUrl: m(media, "agent-avatar.png"),
    avatarAlt: "กมลวรรณ นันทเสน (พี่เก๋)",
    phone: "088-150-9596",
    lineLabel: "@377oddcr",
    lineUrl: "https://line.me/ti/p/@377oddcr",
    consultLabel: "นัดหมายปรึกษาฟรี",
  },
});

const sharedOnlineBuy = (media: MediaMap, sortOrder: number) => ({
  type: SectionType.ONLINE_BUY,
  title: "ซื้อประกันออนไลน์",
  subtitle: "เปรียบเทียบและเลือกซื้อประกันได้ด้วยตัวเอง ง่าย สะดวก ปลอดภัย",
  sortOrder,
  settings: {
    items: [
      {
        href: "https://insure.724.co.th/u/AM00704657",
        imageUrl: m(media, "logo-srikrung.png"),
        label: "ซื้อผ่านศรีกรุง",
        sub: "ศรีกรุงโบรคเกอร์",
      },
      {
        href: "https://adminportal.finbrokerapp.com/register/FNG24-128033",
        imageUrl: m(media, "logo-fin.png"),
        label: "FIN Insurance Broker",
        sub: "ประกันภัยออนไลน์",
      },
    ],
  },
});

export async function seedSitePages(
  prisma: PrismaClient,
  adminId: string,
  media: MediaMap
) {
  await upsertPageWithSections(
    prisma,
    adminId,
    {
      slug: "services",
      title: "บริการ",
      seoTitle: "บริการของเรา | KAE Wealth",
      seoDescription: "ดูแลทุกความเสี่ยง วางแผนทุกเป้าหมายชีวิต",
    },
    [
      {
        type: SectionType.HERO,
        title: "บริการของเรา",
        subtitle: "ดูแลทุกความเสี่ยง วางแผนทุกเป้าหมายชีวิต",
        sortOrder: 0,
        settings: { variant: "subpage" },
      },
      {
        type: SectionType.CUSTOM,
        title: "แบบประกันชีวิต",
        subtitle: "ครอบคลุมทุกด้านของการวางแผนชีวิตและครอบครัว",
        sortOrder: 1,
        settings: { key: "life_intro" },
      },
      {
        type: SectionType.CUSTOM,
        title: "ประกันวินาศภัย",
        subtitle: "คุ้มครองรถยนต์ บ้าน เดินทาง สัตว์เลี้ยง และธุรกิจ",
        sortOrder: 2,
        settings: { key: "nonlife_intro" },
      },
      {
        type: SectionType.PROCESS,
        title: "ขั้นตอนการรับคำปรึกษา",
        subtitle: "เริ่มต้นง่าย ๆ เพียง 4 ขั้นตอน",
        sortOrder: 3,
        settings: {
          variant: "services",
          items: [
            {
              step: "1",
              icon: "messages-square",
              title: "พูดคุยความต้องการ",
              body: "รับฟังเป้าหมายและความต้องการของคุณอย่างละเอียด",
            },
            {
              step: "2",
              icon: "scan-search",
              title: "วิเคราะห์เป้าหมายและความเสี่ยง",
              body: "ประเมินความเสี่ยงและวิเคราะห์แผนที่เหมาะสม",
            },
            {
              step: "3",
              icon: "shield-check",
              title: "เลือกแผนที่เหมาะสม",
              body: "แนะนำแผนประกันและการเงินที่ตรงกับงบประมาณ",
            },
            {
              step: "4",
              icon: "handshake",
              title: "ดูแลต่อเนื่องหลังการขาย",
              body: "ดูแลการเคลม ปรับแผน และให้คำปรึกษาตลอดอายุกรมธรรม์",
            },
          ],
        },
      },
      {
        type: SectionType.FEATURE,
        title: "เราพร้อมดูแลคุณด้วยประสบการณ์และความจริงใจในทุกขั้นตอน",
        subtitle: "ทำไมถึงต้องเลือกเรา",
        sortOrder: 4,
        settings: {
          titleHtml:
            'เราพร้อมดูแลคุณ<br>ด้วยประสบการณ์และ<br><span class="wc-highlight">ความจริงใจ</span>ในทุกขั้นตอน',
          bullets: [
            "วิเคราะห์แผนให้ตรงกับความต้องการ",
            "เปรียบเทียบหลายบริษัทชั้นนำ",
            "ดูแลต่อเนื่องตลอดอายุกรมธรรม์",
          ],
          cards: [
            {
              title: "ให้คำปรึกษาแบบมืออาชีพ",
              meta: "ประสบการณ์มากกว่า 10 ปี",
              icon: "award",
            },
            {
              title: "จริงใจ ไม่เน้นขายเกินจำเป็น",
              meta: "แนะนำเฉพาะสิ่งที่คุณต้องการ",
              icon: "heart",
              active: true,
            },
            {
              title: "เปรียบเทียบแผนให้เหมาะกับงบ",
              meta: "วิเคราะห์หลายแผนก่อนแนะนำ",
              icon: "scale",
            },
            {
              title: "ดูแลการเคลมและบริการหลังการขาย",
              meta: "ประสานงานเคลมจนสำเร็จ",
              icon: "headphones",
            },
          ],
          cta: { label: "ปรึกษาเรา", href: "contact.html" },
        },
      },
      {
        type: SectionType.CUSTOM,
        title: "ให้เราช่วยเลือกแผนประกันที่ใช่สำหรับคุณ",
        subtitle:
          "กรอกข้อมูลเพื่อรับคำปรึกษาจากผู้เชี่ยวชาญ พร้อมใบเสนอราคาเปรียบเทียบจากหลายบริษัทชั้นนำ",
        sortOrder: 5,
        settings: {
          key: "quote_form",
          badge: "ปรึกษาฟรี ไม่มีค่าใช้จ่าย",
          titleHtml: "ให้เราช่วยเลือก<br><span>แผนประกันที่ใช่</span>สำหรับคุณ",
          features: [
            "วิเคราะห์ความต้องการส่วนตัว",
            "เปรียบเทียบจากหลายบริษัท",
            "ไม่มีค่าใช้จ่าย ไม่มีข้อผูกมัด",
          ],
        },
      },
      {
        ...sharedCta(media, "ยังไม่แน่ใจว่าแผนไหนเหมาะกับคุณ?", "ปรึกษาฟรี ไม่มีค่าใช้จ่าย"),
        sortOrder: 6,
      },
    ]
  );

  await upsertPageWithSections(
    prisma,
    adminId,
    {
      slug: "contact",
      title: "ติดต่อเรา",
      seoTitle: "ติดต่อเรา | KAE Wealth",
      seoDescription: "พร้อมให้คำปรึกษา เพื่ออนาคตที่มั่นคงของคุณและครอบครัว",
    },
    [
      {
        type: SectionType.HERO,
        title: "ติดต่อเรา",
        subtitle: "พร้อมให้คำปรึกษา เพื่ออนาคตที่มั่นคงของคุณและครอบครัว",
        sortOrder: 0,
        settings: { variant: "subpage" },
      },
      {
        type: SectionType.CONTACT,
        title: "นัดหมายรับคำปรึกษาฟรี",
        subtitle: null,
        sortOrder: 1,
        settings: {
          agent: {
            name: "กมลวรรณ นันทเสน (พี่เก๋)",
            title: "รองผู้จัดการภาค",
            desc: "ที่ปรึกษาการเงินและประกันภัยครบวงจร วิเคราะห์ความต้องการของแต่ละบุคคล เพื่อเลือกแผนประกันและการวางแผนทางการเงินที่เหมาะสมที่สุด",
            avatarUrl: m(media, "agent-avatar.png"),
          },
          formTitle: "นัดหมายรับคำปรึกษาฟรี",
        },
      },
      { ...sharedOnlineBuy(media, 2) },
      {
        type: SectionType.CUSTOM,
        title: "ประเภทประกันที่ให้บริการ",
        subtitle: "เลือกดูแผนประกันที่สนใจ",
        sortOrder: 3,
        settings: {
          key: "insurance_types",
          items: [
            { icon: "heart", title: "ประกันชีวิต", href: "services.html#life-insurance" },
            { icon: "heart-pulse", title: "ประกันสุขภาพ", href: "plan-health.html" },
            { icon: "car", title: "ประกันรถยนต์", href: "plan-car.html" },
            { icon: "home", title: "ประกันบ้าน", href: "plan-home.html" },
            { icon: "piggy-bank", title: "ออม / เกษียณ", href: "plan-saving.html" },
            { icon: "plane", title: "ประกันเดินทาง", href: "plan-travel.html" },
          ],
        },
      },
      {
        type: SectionType.FAQ,
        title: "คำถามที่พบบ่อย",
        subtitle: "รวมคำตอบสำหรับข้อสงสัยเกี่ยวกับประกันและบริการของเรา",
        sortOrder: 4,
        settings: {
          items: [
            {
              q: "ทำประกันชีวิตต้องเตรียมเอกสารอะไรบ้าง?",
              a: "สำเนาบัตรประชาชน สำเนาทะเบียนบ้าน และข้อมูลผู้รับผลประโยชน์ สำหรับทุนประกันสูงอาจต้องมีใบรับรองแพทย์เพิ่มเติม",
            },
            {
              q: "เบี้ยประกันเริ่มต้นเท่าไหร่?",
              a: "เบี้ยประกันขึ้นอยู่กับอายุ เพศ สุขภาพ และแผนที่เลือก โดยเริ่มต้นตั้งแต่หลักร้อยบาทต่อเดือน",
            },
            {
              q: "ประกันชีวิตกับประกันสุขภาพต่างกันอย่างไร?",
              a: "ประกันชีวิตให้ความคุ้มครองกรณีเสียชีวิตหรือทุพพลภาพ ส่วนประกันสุขภาพคุ้มครองค่ารักษาพยาบาล",
            },
            {
              q: "ปรึกษาฟรีจริงไหม? มีค่าใช้จ่ายแอบแฝงหรือเปล่า?",
              a: "ปรึกษาฟรีจริงครับ ไม่มีค่าใช้จ่ายใดๆ ทั้งสิ้น เราให้คำปรึกษาอย่างจริงใจ ไม่บังคับซื้อ",
            },
          ],
        },
      },
      {
        ...sharedCta(
          media,
          "พร้อมวางแผนอนาคตไปด้วยกัน",
          "ปรึกษาฟรี ไม่มีค่าใช้จ่าย ยินดีดูแลคุณและครอบครัว"
        ),
        sortOrder: 5,
      },
    ]
  );

  await upsertPageWithSections(
    prisma,
    adminId,
    {
      slug: "articles",
      title: "บทความ",
      seoTitle: "บทความ | KAE Wealth",
      seoDescription: "เรียนรู้เรื่องประกันและการวางแผนการเงินแบบเข้าใจง่าย",
    },
    [
      {
        type: SectionType.HERO,
        title: "บทความ",
        subtitle: "เรียนรู้เรื่องประกันและการวางแผนการเงินแบบเข้าใจง่าย",
        sortOrder: 0,
        settings: { variant: "subpage" },
      },
      {
        type: SectionType.CUSTOM,
        title: "บทความแนะนำ",
        subtitle: null,
        sortOrder: 1,
        settings: { key: "featured_heading" },
      },
      {
        type: SectionType.CUSTOM,
        title: "บทความล่าสุด",
        subtitle: "อัปเดตความรู้และข่าวสารด้านประกัน",
        sortOrder: 2,
        settings: { key: "list_heading" },
      },
      {
        type: SectionType.CUSTOM,
        title: "เสียงจากลูกค้า",
        subtitle: "วิดีโอรีวิวและประสบการณ์จริง",
        sortOrder: 3,
        settings: {
          key: "client_videos",
          viewAllLabel: "ดูทั้งหมด",
          viewAllHref: "reviews.html",
        },
      },
      {
        type: SectionType.CUSTOM,
        title: "บริการลูกค้า",
        subtitle: "ช่องทางและความช่วยเหลือหลังการขาย",
        sortOrder: 4,
        settings: {
          key: "customer_services",
          items: [
            {
              icon: "file-text",
              title: "เอกสารกรมธรรม์",
              body: "ขอสำเนาหรือตรวจสอบสถานะกรมธรรม์",
              href: "contact.html",
            },
            {
              icon: "clipboard-check",
              title: "แจ้งเคลม",
              body: "ขั้นตอนและเอกสารสำหรับการเคลม",
              href: "contact.html",
            },
            {
              icon: "phone",
              title: "ติดต่อที่ปรึกษา",
              body: "ปรึกษาแผนประกันและปรับความคุ้มครอง",
              href: "contact.html",
            },
          ],
        },
      },
      {
        type: SectionType.CUSTOM,
        title: "ดาวน์โหลด",
        subtitle: "เอกสารและโบรชัวร์ที่เป็นประโยชน์",
        sortOrder: 5,
        settings: {
          key: "downloads",
          items: [
            {
              icon: "download",
              title: "โบรชัวร์ผลิตภัณฑ์",
              body: "สรุปแผนประกันยอดนิยม",
              fileUrl: "#",
            },
            {
              icon: "file",
              title: "คู่มือการเคลม",
              body: "ขั้นตอนและเอกสารที่ต้องใช้",
              fileUrl: "#",
            },
          ],
        },
      },
      {
        type: SectionType.CUSTOM,
        title: "ให้เราช่วยเลือกแผนประกันที่ใช่สำหรับคุณ",
        subtitle: "กรอกข้อมูลเพื่อรับคำปรึกษาจากผู้เชี่ยวชาญ",
        sortOrder: 6,
        settings: {
          key: "quote_form",
          badge: "ปรึกษาฟรี ไม่มีค่าใช้จ่าย",
          titleHtml: "ให้เราช่วยเลือก<br><span>แผนประกันที่ใช่</span>สำหรับคุณ",
          features: [
            "วิเคราะห์ความต้องการส่วนตัว",
            "เปรียบเทียบจากหลายบริษัท",
            "ไม่มีค่าใช้จ่าย ไม่มีข้อผูกมัด",
          ],
        },
      },
      {
        ...sharedCta(media, "พร้อมวางแผนอนาคตไปกับเรา", "ปรึกษาฟรี ไม่มีค่าใช้จ่าย"),
        sortOrder: 7,
      },
    ]
  );

  await upsertPageWithSections(
    prisma,
    adminId,
    {
      slug: "reviews",
      title: "รีวิว / ข่าวสาร",
      seoTitle: "รีวิวและข่าวสาร | KAE Wealth",
      seoDescription: "ติดตามข่าวสาร กิจกรรม และอัปเดตล่าสุด",
    },
    [
      {
        type: SectionType.HERO,
        title: "รีวิว / ข่าวสาร",
        subtitle: "ติดตามข่าวสาร กิจกรรม และอัปเดตล่าสุดจาก KAE Wealth & Insurance Center",
        sortOrder: 0,
        settings: { variant: "subpage" },
      },
      {
        type: SectionType.CUSTOM,
        title: "ปลดล็อกรายได้ที่ไม่มีเพดาน พร้อมอิสระในการใช้ชีวิตที่คุณออกแบบเองได้",
        subtitle:
          "เหนื่อยไหม? กับการทุ่มเททำงานหนักแต่รายได้ยังคงถูกจำกัดด้วยฐานเงินเดือนเดิม ๆ... มาร่วมเป็น “ที่ปรึกษาประกันชีวิต” อาชีพที่จะเปลี่ยนให้คุณเป็นเจ้านายตัวเอง!",
        sortOrder: 1,
        settings: {
          key: "career_pinned",
          eyebrow: "ร่วมงานกับ KAE Wealth & Insurance Center",
          titleHtml:
            "ปลดล็อกรายได้ที่ไม่มีเพดาน<br>พร้อมอิสระในการใช้ชีวิตที่คุณออกแบบเองได้",
          imageUrl:
            "https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=960&h=540&fit=crop&q=80",
          imageAlt: "อาชีพที่ปรึกษาประกันชีวิต ทีมงานมืออาชีพ",
          cta: { label: "สนใจร่วมงาน ติดต่อเรา", href: "contact.html" },
          features: [
            { icon: "trending-up", label: "รายได้ไม่จำกัด" },
            { icon: "clock", label: "อิสระเรื่องเวลา" },
            { icon: "map-pin", label: "ทำงานที่ไหนก็ได้" },
            { icon: "users", label: "ทีมซัพพอร์ตพร้อมเคียงข้าง" },
          ],
        },
      },
      {
        type: SectionType.FAQ,
        title: "คำถามที่พบบ่อย",
        subtitle: "ข้อสงสัยเกี่ยวกับการเคลมและการสมัครงาน",
        sortOrder: 2,
        settings: {
          items: [
            {
              q: "สนใจสมัครเป็นตัวแทนต้องเริ่มอย่างไร?",
              a: "ติดต่อพี่เก๋ผ่าน LINE หรือโทรศัพท์ เพื่อนัดหมายพูดคุยและรับข้อมูลหลักสูตรอบรม",
            },
            {
              q: "เคลมประกันต้องใช้เอกสารอะไร?",
              a: "ขึ้นอยู่กับประเภทการเคลม โดยทั่วไปใช้บัตรประชาชน ใบรับรองแพทย์ และแบบฟอร์มเคลมของบริษัท",
            },
          ],
        },
      },
      {
        ...sharedCta(media, "พร้อมวางแผนอนาคตไปกับเรา", "ปรึกษาฟรี ไม่มีค่าใช้จ่าย"),
        sortOrder: 3,
      },
    ]
  );

  const privacyBody = `<p class="legal-updated">ปรับปรุงล่าสุด: 1 กรกฎาคม 2567</p>
<h2>1. บทนำ</h2>
<p>KAE Wealth &amp; Insurance Center (&quot;เรา&quot;) ให้ความสำคัญกับการคุ้มครองข้อมูลส่วนบุคคลของท่าน นโยบายฉบับนี้อธิบายวิธีการเก็บรวบรวม ใช้ เปิดเผย และดูแลข้อมูลส่วนบุคคลของท่านเมื่อใช้งานเว็บไซต์และบริการของเรา ตามพระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA)</p>
<h2>2. ข้อมูลที่เราเก็บรวบรวม</h2>
<p>เราอาจเก็บรวบรวมข้อมูลระบุตัวตน ข้อมูลจากแบบฟอร์มติดต่อ และข้อมูลการใช้งานเว็บไซต์</p>
<h2>3. วัตถุประสงค์ในการใช้ข้อมูล</h2>
<p>เพื่อติดต่อกลับ ให้คำปรึกษา จัดทำใบเสนอราคา ปรับปรุงบริการ และปฏิบัติตามกฎหมาย</p>
<h2>4. การเปิดเผยข้อมูล</h2>
<p>เราจะไม่เปิดเผยข้อมูลแก่บุคคลภายนอก เว้นแต่ได้รับความยินยอม หรือเป็นไปตามกฎหมาย</p>
<h2>5. การติดต่อ</h2>
<p>โทร 088-150-9596 | LINE @377oddcr</p>`;

  await upsertPageWithSections(
    prisma,
    adminId,
    {
      slug: "privacy",
      title: "นโยบายส่วนบุคคล",
      seoTitle: "นโยบายส่วนบุคคล | KAE Wealth",
      seoDescription: "Privacy Policy — KAE Wealth & Insurance Center",
    },
    [
      {
        type: SectionType.HERO,
        title: "นโยบายส่วนบุคคล",
        subtitle: "Privacy Policy — KAE Wealth & Insurance Center",
        sortOrder: 0,
        settings: { variant: "subpage" },
      },
      {
        type: SectionType.CUSTOM,
        title: "เนื้อหานโยบาย",
        subtitle: null,
        body: privacyBody,
        sortOrder: 1,
        settings: { key: "legal_body" },
      },
    ]
  );
}
