import { PrismaClient, PublishStatus, SectionType } from "@prisma/client";
import type { MediaMap } from "./seed-media";

function m(media: MediaMap, name: string, fallback = "") {
  return media[name]?.url || fallback || `assets/images/${name}`;
}

/** Replace home page sections to match index.html structure. */
export async function seedHomePage(
  prisma: PrismaClient,
  adminId: string,
  media: MediaMap
) {
  const home = await prisma.page.upsert({
    where: { slug: "home" },
    update: {
      title: "หน้าแรก",
      status: PublishStatus.PUBLISHED,
      seoTitle: "KAE Wealth & Insurance Center",
      seoDescription:
        "ที่ปรึกษาการเงินและประกันภัยครบวงจร — ชีวิต สุขภาพ รถยนต์ บ้าน ออม และเกษียณ",
      updatedById: adminId,
    },
    create: {
      slug: "home",
      title: "หน้าแรก",
      status: PublishStatus.PUBLISHED,
      seoTitle: "KAE Wealth & Insurance Center",
      seoDescription:
        "ที่ปรึกษาการเงินและประกันภัยครบวงจร — ชีวิต สุขภาพ รถยนต์ บ้าน ออม และเกษียณ",
      createdById: adminId,
      updatedById: adminId,
    },
  });

  await prisma.section.deleteMany({ where: { pageId: home.id } });

  const sections = [
    {
      type: SectionType.HERO,
      title: "วางแผนประกันอย่างมั่นใจกับ KAE Wealth",
      subtitle:
        "ที่ปรึกษาการเงินและประกันภัยครบวงจร\nดูแลประกันชีวิต ประกันสุขภาพ ประกันรถยนต์ ประกันบ้านและทรัพย์สิน พร้อมวางแผนการออม การเกษียณ และการลดหย่อนภาษี",
      body: null as string | null,
      sortOrder: 0,
      settings: {
        titleHtml:
          'วางแผนประกันอย่างมั่นใจ<br>กับ <span class="hero-highlight">KAE Wealth</span>',
        primaryCta: { label: "นัดหมายปรึกษาฟรี", href: "#", consult: true },
        secondaryCta: { label: "ติดต่อเรา", href: "contact.html" },
        imageUrl: m(media, "hero-family.png"),
        imageAlt: "ครอบครัวมีความสุขและได้รับการคุ้มครอง",
        stats: [
          { value: "10+", label: "ปีประสบการณ์ด้านประกันและการเงิน" },
          { value: "1,000+", label: "ครอบครัวไว้วางใจให้เราดูแล" },
        ],
        floatCards: [
          {
            href: "https://insure.724.co.th/u/AM00704657",
            imageUrl: m(media, "logo-srikrung.png"),
            title: "ซื้อผ่านศรีกรุง",
            subtitle: "ซื้อประกันออนไลน์",
          },
          {
            href: "https://adminportal.finbrokerapp.com/register/FNG24-128033",
            imageUrl: m(media, "logo-fin.png"),
            title: "FIN Insurance Broker",
            subtitle: "ซื้อประกันออนไลน์",
          },
        ],
      },
    },
    {
      type: SectionType.ABOUT,
      title: "เกี่ยวกับเรา",
      subtitle:
        "กมลวรรณ นันทเสน (พี่เก๋) ที่ปรึกษาการเงินและประกันภัยครบวงจร วิเคราะห์ความต้องการของแต่ละบุคคล เพื่อเลือกแผนประกันและการวางแผนทางการเงินที่เหมาะสมที่สุด",
      body: null,
      sortOrder: 1,
      settings: {
        agent: {
          name: "กมลวรรณ นันทเสน (พี่เก๋)",
          role: "กมลวรรณ นันทเสน · ตัวแทนประกันชีวิต บริษัทไทยประกันชีวิต จำกัด (มหาชน)",
          avatarUrl: m(media, "agent-avatar.png"),
          photoUrl: m(media, "agent-profile.png"),
          phone: "088-150-9596",
          lineUrl: "https://line.me/ti/p/@377oddcr",
          stats: [
            { label: "ตำแหน่ง", value: "ตัวแทนประกันชีวิต" },
            { label: "บริษัท", value: "ไทยประกันชีวิต จำกัด (มหาชน)" },
            { label: "เบอร์ติดต่อ", value: "088-150-9596" },
            { label: "ใบอนุญาตตัวแทนชีวิต", value: "6501048470" },
            { label: "ใบอนุญาตนายหน้าวินาศภัย", value: "6504007087" },
          ],
        },
        bullets: [
          "วิเคราะห์ก่อนแนะนำ ไม่ขายเกินความจำเป็น",
          "ดูแลลูกค้ากว่า 1,000 ครอบครัวด้วยความจริงใจ",
          "ดูแลหลังการขายและการเคลมครบทุกขั้นตอน",
        ],
        primaryCta: { label: "รู้จักพี่เก๋เพิ่มเติม", href: "contact.html" },
        secondaryCta: { label: "นัดปรึกษาฟรี", href: "#", consult: true },
      },
    },
    {
      type: SectionType.SERVICE,
      title: "บริการของเรา",
      subtitle: "บริการประกันและการวางแผนการเงินครบวงจร",
      body: null,
      sortOrder: 2,
      settings: {
        viewAllHref: "services.html",
        viewAllLabel: "ดูบริการทั้งหมด",
        items: [
          {
            icon: "heart",
            title: "ประกันชีวิต",
            body: "วางแผนความคุ้มครองชีวิตและครอบครัวอย่างเหมาะสม สร้างความมั่นใจให้คนที่คุณรัก",
            href: "services.html",
            featured: false,
          },
          {
            icon: "heart-pulse",
            title: "ประกันสุขภาพ",
            body: "คุ้มครองค่ารักษาพยาบาลและสุขภาพครอบครัว ลดภาระค่าใช้จ่ายเมื่อเจ็บป่วย",
            href: "services.html",
            featured: true,
          },
          {
            icon: "car",
            title: "ประกันรถยนต์",
            body: "เลือกแผนประกันรถยนต์ที่เหมาะกับการใช้งาน คุ้มครองทั้งรถและบุคคลที่สาม",
            href: "services.html",
            featured: false,
          },
          {
            icon: "home",
            title: "ประกันบ้านและทรัพย์สิน",
            body: "ปกป้องบ้านและทรัพย์สินมีค่าจากความเสี่ยงต่างๆ สร้างความอุ่นใจให้ครอบครัว",
            href: "services.html",
            featured: false,
          },
          {
            icon: "piggy-bank",
            title: "ออมและเกษียณ",
            body: "วางแผนการออมและการเกษียณอย่างเป็นระบบ เตรียมพร้อมสำหรับอนาคตที่มั่นคง",
            href: "services.html",
            featured: false,
          },
          {
            icon: "plane",
            title: "ประกันเดินทางและอื่นๆ",
            body: "ประกันเดินทางและบริการประกันภัยอื่นๆ ครอบคลุมทุกด้านของชีวิต",
            href: "services.html",
            featured: false,
          },
        ],
      },
    },
    {
      type: SectionType.PLANS,
      title: "แบบประกันแนะนำ",
      subtitle: "แผนประกันยอดนิยมที่คัดเลือกตามความต้องการของลูกค้า",
      body: null,
      sortOrder: 3,
      settings: {
        viewAllHref: "services.html",
        viewAllLabel: "ดูแบบประกันทั้งหมด",
        items: [
          {
            href: "plan-detail.html",
            imageUrl: m(media, "plan-life.png"),
            badge: "ชีวิต",
            title: "ประกันชีวิตแบบตลอดชีพ",
            body: "คุ้มครองตลอดชีพ สร้างมรดกและความมั่นใจให้ครอบครัว",
            features: ["ทุนประกันตลอดชีพ", "วางแผนมรดกและภาษี", "รับเงินคืนตามเงื่อนไข"],
          },
          {
            href: "plan-health.html",
            imageUrl: m(media, "plan-health.png"),
            badge: "สุขภาพ",
            title: "ประกันสุขภาพ IPD/OPD",
            body: "คุ้มครองค่ารักษาทั้งผู้ป่วยในและผู้ป่วยนอก",
            features: ["ค่าห้อง ค่าผ่าตัด ค่ายา", "เลือกวงเงินได้ตามงบ", "คุ้มครองครอบครัวได้"],
          },
          {
            href: "plan-health.html",
            imageUrl: m(media, "plan-ci.png"),
            badge: "สุขภาพ",
            title: "ประกันโรคร้ายแรง (CI)",
            body: "รับทุนประกันเมื่อวินิจฉัยโรคร้ายแรง ใช้ดูแลครอบครัวได้ทันที",
            features: ["ครอบคลุมโรคร้ายแรงหลัก", "จ่ายทุนครั้งเดียวเมื่อวินิจฉัย", "เสริมความคุ้มครองได้"],
          },
          {
            href: "plan-saving.html",
            imageUrl: m(media, "plan-saving.png"),
            badge: "ออม",
            title: "ประกันออมทรัพย์และลดหย่อนภาษี",
            body: "ออมเงินและลดหย่อนภาษีไปพร้อมกัน วางแผนอนาคตอย่างเป็นระบบ",
            features: ["ลดหย่อนภาษีตามกฎหมาย", "รับเงินคืนเมื่อครบสัญญา", "เหมาะกับการวางแผนระยะยาว"],
          },
        ],
      },
    },
    {
      type: SectionType.PROCESS,
      title: "วางแผนกับเรา ได้อะไร",
      subtitle: null,
      body: null,
      sortOrder: 4,
      settings: {
        items: [
          {
            step: "ขั้นที่ 1",
            icon: "messages-square",
            title: "พูดคุยเป้าหมาย",
            body: "รับฟังและทำความเข้าใจเป้าหมายชีวิตของคุณ",
          },
          {
            step: "ขั้นที่ 2",
            icon: "clipboard-list",
            title: "วิเคราะห์ความต้องการ",
            body: "ประเมินความเสี่ยงและความต้องการอย่างละเอียด",
          },
          {
            step: "ขั้นที่ 3",
            icon: "shield-check",
            title: "เลือกแผนที่เหมาะสม",
            body: "แนะนำแผนประกันและการเงินที่เหมาะกับคุณ",
          },
          {
            step: "ขั้นที่ 4",
            icon: "hand-heart",
            title: "ดูแลต่อเนื่อง",
            body: "ดูแลหลังการขายและการเคลมตลอดอายุกรมธรรม์",
          },
        ],
      },
    },
    {
      type: SectionType.CUSTOM,
      title: "บทความ / ข่าวสาร กิจกรรม",
      subtitle:
        "อัปเดตความรู้ด้านประกันและการวางแผนการเงิน ข่าวสาร และกิจกรรมล่าสุด เพื่อให้คุณตัดสินใจได้อย่างมั่นใจในทุกช่วงชีวิต",
      body: null,
      sortOrder: 5,
      settings: {
        key: "articles_teaser",
        viewAllHref: "articles.html",
        viewAllLabel: "อ่านบทความทั้งหมด",
        videos: [
          {
            posterUrl: m(media, "article-gym.png"),
            src: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
            caption: "ลูกค้าไว้วางใจ ให้เราดูแลด้วยใจ",
          },
          {
            posterUrl: m(media, "article-elderly-care.png"),
            src: "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
            caption: "วางแผนความคุ้มครอง ครอบคลุมทุกช่วงชีวิต",
          },
        ],
        cards: [
          {
            href: "articles.html",
            imageUrl: m(media, "article-rehab.png"),
            title: "วางแผนประกันชีวิตอย่างไรให้คุ้มค่า",
            body: "เคล็ดลับการเลือกประกันชีวิตที่เหมาะกับวัยและรายได้ของคุณ",
            date: "12 พ.ค. 2567",
          },
          {
            href: "articles.html",
            imageUrl: m(media, "article-jogging.png"),
            title: "เช็กสุขภาพก่อนซื้อประกัน ทำไมถึงสำคัญ",
            body: "ทำความเข้าใจการตรวจสุขภาพก่อนทำประกันและผลกระทบต่อเบี้ย",
            date: "5 พ.ค. 2567",
          },
          {
            href: "articles.html",
            imageUrl: m(media, "article-car.png"),
            title: "ประกันรถยนต์เลือกอย่างไรให้เหมาะ",
            body: "เปรียบเทียบประกันชั้น 1, 2+, 3+ ว่าแบบไหนเหมาะกับคุณ",
            date: "28 เม.ย. 2567",
          },
          {
            href: "articles.html",
            imageUrl: m(media, "article-retire.png"),
            title: "วางแผนเกษียณด้วยการออม เริ่มต้นอย่างไร",
            body: "แนวทางการออมและลงทุนเพื่อเตรียมพร้อมสู่วัยเกษียณอย่างมั่นคง",
            date: "20 เม.ย. 2567",
          },
        ],
      },
    },
    {
      type: SectionType.REVIEW,
      title: "รีวิวจากลูกค้าที่ไว้วางใจ",
      subtitle: null,
      body: null,
      sortOrder: 6,
      settings: {
        items: [
          {
            quote:
              "ให้คำแนะนำตรงกับความต้องการ ไม่ขายเกินความจำเป็น พี่เก๋อธิบายละเอียดและเข้าใจง่ายมากค่ะ",
            name: "คุณสมหญิง",
            role: "เจ้าของธุรกิจ SME",
            avatarUrl:
              "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80",
            rating: 5,
          },
          {
            quote:
              "ช่วยวางแผนสุขภาพทั้งครอบครัวได้ดีมาก ลูกๆ ก็มีประกันที่เหมาะสม ประทับใจการดูแลตลอดมาครับ",
            name: "คุณสมชาย",
            role: "พนักงานบริษัทเอกชน",
            avatarUrl:
              "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80",
            rating: 5,
          },
          {
            quote:
              "ดูแลตอนเคลมดีมาก ประทับใจ พี่เก๋ช่วยประสานงานจนเคลมสำเร็จ ไม่ต้องกังวลเลยค่ะ",
            name: "คุณวิไล",
            role: "ฟรีแลนซ์",
            avatarUrl:
              "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&q=80",
            rating: 5,
          },
          {
            quote:
              "วางแผนเกษียณให้ชัดเจนมาก รู้สึกมั่นใจว่าอนาคตจะไม่ต้องเป็นห่วง ขอบคุณพี่เก๋มากครับ",
            name: "คุณประเสริฐ",
            role: "ข้าราชการเกษียณ",
            avatarUrl:
              "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&q=80",
            rating: 5,
          },
        ],
      },
    },
    {
      type: SectionType.ONLINE_BUY,
      title: "ซื้อประกันออนไลน์",
      subtitle: "เปรียบเทียบและเลือกซื้อประกันได้ด้วยตัวเอง ง่าย สะดวก ปลอดภัย",
      body: null,
      sortOrder: 7,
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
            logoClass: "online-buy-card-logo--fin",
          },
        ],
      },
    },
    {
      type: SectionType.CTA,
      title: "พร้อมวางแผนอนาคตไปกับเรา",
      subtitle: "ปรึกษาฟรี ไม่มีค่าใช้จ่าย",
      body: null,
      sortOrder: 8,
      settings: {
        avatarUrl: m(media, "agent-avatar.png"),
        avatarAlt: "กมลวรรณ นันทเสน (พี่เก๋)",
        phone: "088-150-9596",
        lineLabel: "@377oddcr",
        lineUrl: "https://line.me/ti/p/@377oddcr",
        consultLabel: "นัดหมายปรึกษาฟรี",
      },
    },
  ];

  for (const section of sections) {
    await prisma.section.create({
      data: {
        pageId: home.id,
        type: section.type,
        title: section.title,
        subtitle: section.subtitle,
        body: section.body,
        settings: section.settings,
        sortOrder: section.sortOrder,
        isVisible: true,
        updatedById: adminId,
      },
    });
  }

  console.log(`  Home sections: ${sections.length}`);
  return home;
}
