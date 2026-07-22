import { PlanGroup, PublishStatus, type Prisma } from "@prisma/client";

type SeedPlan = {
  slug: string;
  title: string;
  excerpt: string;
  group: PlanGroup;
  categoryKey: string;
  tagLabel: string;
  tagColor: string;
  pageUrl: string;
  imageUrl: string;
  consultType: string;
  sortOrder: number;
  stats: Prisma.InputJsonValue;
  highlights: Prisma.InputJsonValue;
};

export const seedPlans: SeedPlan[] = [
  {
    slug: "life",
    title: "ประกันชีวิตและวางแผนมรดก",
    excerpt:
      "คุ้มครองชีวิต สร้างมรดกให้คนที่คุณรัก ทั้งแบบตลอดชีพและชั่วระยะเวลา พร้อมวางแผนมรดกและภาษี",
    group: "LIFE",
    categoryKey: "life",
    tagLabel: "คุ้มครองชีวิต",
    tagColor: "#e74c3c",
    pageUrl: "plan-detail.html",
    imageUrl: "https://images.unsplash.com/photo-1511895426328-dc8714191300?w=800&q=80",
    consultType: "life",
    sortOrder: 0,
    stats: [
      { num: "ตลอดชีพ", label: "ระยะคุ้มครอง" },
      { num: "ลดหย่อนภาษี", label: "สิทธิประโยชน์" },
      { num: "มรดก", label: "วางแผนครอบครัว" },
      { num: "24/7", label: "คำปรึกษา" },
    ],
    highlights: [
      {
        icon: "shield-check",
        title: "คุ้มครองชีวิตครบวงจร",
        body: "เลือกแบบตลอดชีพหรือชั่วระยะเวลาได้ตามเป้าหมาย",
      },
      {
        icon: "landmark",
        title: "วางแผนมรดก",
        body: "ส่งต่อความมั่นคงทางการเงินให้คนที่คุณรัก",
      },
    ],
  },
  {
    slug: "health",
    title: "ประกันสุขภาพและโรคร้ายแรง",
    excerpt:
      "คุ้มครองค่ารักษาพยาบาล IPD/OPD ประกันโรคร้ายแรง (CI) รวมถึงประกันสุขภาพเด็กและครอบครัว",
    group: "LIFE",
    categoryKey: "health",
    tagLabel: "สุขภาพ",
    tagColor: "#2980b9",
    pageUrl: "plan-health.html",
    imageUrl: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&q=80",
    consultType: "health",
    sortOrder: 1,
    stats: [
      { num: "100 ล้าน", label: "ค่ารักษาสูงสุด" },
      { num: "IPD+OPD", label: "ผู้ป่วยในและนอก" },
      { num: "25,000+", label: "ค่าห้อง/วัน" },
      { num: "1 เดือน-65 ปี", label: "อายุรับประกัน" },
    ],
    highlights: [
      {
        icon: "shield-check",
        title: "ค่ารักษาสูงสุด 100 ล้านบาท",
        body: "คุ้มครองค่ารักษาพยาบาลสูงสุดถึง 100 ล้านบาทต่อปี",
      },
      {
        icon: "hospital",
        title: "ครอบคลุม IPD/OPD",
        body: "คุ้มครองทั้งผู้ป่วยในและผู้ป่วยนอกในแผนเดียว",
      },
    ],
  },
  {
    slug: "accident",
    title: "ประกันอุบัติเหตุ",
    excerpt: "คุ้มครองอุบัติเหตุ 24 ชม. ค่ารักษาพยาบาลจากอุบัติเหตุ ทุนประกันกรณีทุพพลภาพ",
    group: "LIFE",
    categoryKey: "accident",
    tagLabel: "อุบัติเหตุ",
    tagColor: "#e67e22",
    pageUrl: "plan-accident.html",
    imageUrl: "https://images.unsplash.com/photo-1504439468489-c8920d796a29?w=800&q=80",
    consultType: "accident",
    sortOrder: 2,
    stats: [
      { num: "24 ชม.", label: "คุ้มครอง" },
      { num: "PA", label: "ประเภท" },
      { num: "ทุพพลภาพ", label: "ทุนประกัน" },
      { num: "ค่ารักษา", label: "จากอุบัติเหตุ" },
    ],
    highlights: [
      {
        icon: "shield-alert",
        title: "คุ้มครองอุบัติเหตุรอบด้าน",
        body: "ทั้งค่ารักษาและทุนกรณีทุพพลภาพจากอุบัติเหตุ",
      },
    ],
  },
  {
    slug: "saving",
    title: "ประกันออมทรัพย์และลดหย่อนภาษี",
    excerpt: "ออมเงินพร้อมรับความคุ้มครอง ลดหย่อนภาษีสูงสุดตามกฎหมาย รับเงินคืนเมื่อครบสัญญา",
    group: "LIFE",
    categoryKey: "saving",
    tagLabel: "ออมและเกษียณ",
    tagColor: "#27ae60",
    pageUrl: "plan-saving.html",
    imageUrl: "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=800&q=80",
    consultType: "saving",
    sortOrder: 3,
    stats: [
      { num: "ลดหย่อนภาษี", label: "สิทธิประโยชน์" },
      { num: "เงินคืน", label: "ครบสัญญา" },
      { num: "คุ้มครอง", label: "ชีวิต" },
      { num: "ออม", label: "ระยะยาว" },
    ],
    highlights: [
      {
        icon: "piggy-bank",
        title: "ออมพร้อมคุ้มครอง",
        body: "สะสมเงินและได้รับความคุ้มครองชีวิตไปพร้อมกัน",
      },
    ],
  },
  {
    slug: "retire",
    title: "ประกันผู้สูงอายุและบำนาญ/เกษียณ",
    excerpt: "เตรียมพร้อมสู่วัยเกษียณอย่างมั่นคง ประกันบำนาญรายเดือน วางแผนเกษียณครบวงจร",
    group: "LIFE",
    categoryKey: "retire",
    tagLabel: "บำนาญ/เกษียณ",
    tagColor: "#8e44ad",
    pageUrl: "plan-retire.html",
    imageUrl: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&q=80",
    consultType: "retire",
    sortOrder: 4,
    stats: [
      { num: "บำนาญ", label: "รายเดือน" },
      { num: "เกษียณ", label: "วางแผน" },
      { num: "มั่นคง", label: "รายได้" },
      { num: "ยาว", label: "ระยะคุ้มครอง" },
    ],
    highlights: [
      {
        icon: "armchair",
        title: "รายได้หลังเกษียณ",
        body: "ออกแบบแผนบำนาญให้พอใช้ในวัยเกษียณ",
      },
    ],
  },
  {
    slug: "child",
    title: "ประกันเพื่อลูกรัก",
    excerpt: "วางแผนอนาคตให้ลูกน้อยตั้งแต่วันนี้ ทั้งประกันการศึกษาและประกันสุขภาพเด็ก",
    group: "LIFE",
    categoryKey: "child",
    tagLabel: "สุขภาพเด็ก",
    tagColor: "#2980b9",
    pageUrl: "plan-child.html",
    imageUrl: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800&q=80",
    consultType: "child",
    sortOrder: 5,
    stats: [
      { num: "การศึกษา", label: "วางแผน" },
      { num: "สุขภาพเด็ก", label: "คุ้มครอง" },
      { num: "อนาคต", label: "ลูกน้อย" },
      { num: "ครอบครัว", label: "มั่นคง" },
    ],
    highlights: [
      {
        icon: "baby",
        title: "เพื่ออนาคตลูก",
        body: "ทั้งการศึกษาและสุขภาพเด็กในแผนเดียว",
      },
    ],
  },
  {
    slug: "invest",
    title: "ประกันควบการลงทุน",
    excerpt: "คุ้มครองชีวิตพร้อมโอกาสผลตอบแทนจากการลงทุน ยืดหยุ่นตามเป้าหมายการเงิน",
    group: "LIFE",
    categoryKey: "invest",
    tagLabel: "ควบลงทุน",
    tagColor: "#16a085",
    pageUrl: "plan-invest.html",
    imageUrl: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&q=80",
    consultType: "invest",
    sortOrder: 6,
    stats: [
      { num: "Unit Linked", label: "ประเภท" },
      { num: "ยืดหยุ่น", label: "เบี้ย/ลงทุน" },
      { num: "ผลตอบแทน", label: "โอกาส" },
      { num: "คุ้มครอง", label: "ชีวิต" },
    ],
    highlights: [
      {
        icon: "trending-up",
        title: "คุ้มครองพร้อมลงทุน",
        body: "ผสมผสานความคุ้มครองชีวิตกับโอกาสสร้างผลตอบแทน",
      },
    ],
  },
  {
    slug: "car",
    title: "ประกันรถยนต์ / พรบ.",
    excerpt: "ประกันชั้น 1, 2+, 3+ พ.ร.บ. รถยนต์ และประกันรถยนต์ EV คุ้มครองครบทุกกรณี",
    group: "NONLIFE",
    categoryKey: "car",
    tagLabel: "รถยนต์",
    tagColor: "#2c3e50",
    pageUrl: "plan-car.html",
    imageUrl: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=800&q=80",
    consultType: "car",
    sortOrder: 0,
    stats: [
      { num: "ชั้น 1-3+", label: "ความคุ้มครอง" },
      { num: "พ.ร.บ.", label: "ภาคบังคับ" },
      { num: "EV", label: "รองรับ" },
      { num: "เคลมง่าย", label: "บริการ" },
    ],
    highlights: [
      {
        icon: "car",
        title: "ครบทุกชั้นประกัน",
        body: "เลือกชั้นที่เหมาะกับการใช้งานและงบประมาณ",
      },
    ],
  },
  {
    slug: "home",
    title: "ประกันบ้านและอัคคีภัย",
    excerpt: "ประกันอัคคีภัยบ้านอยู่อาศัย ประกันทรัพย์สินในอาคาร และประกันน้ำท่วม",
    group: "NONLIFE",
    categoryKey: "home",
    tagLabel: "บ้านและทรัพย์สิน",
    tagColor: "#e67e22",
    pageUrl: "plan-home.html",
    imageUrl: "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800&q=80",
    consultType: "home",
    sortOrder: 1,
    stats: [
      { num: "อัคคีภัย", label: "คุ้มครอง" },
      { num: "น้ำท่วม", label: "ภัยธรรมชาติ" },
      { num: "ทรัพย์สิน", label: "ในอาคาร" },
      { num: "บ้าน", label: "อยู่อาศัย" },
    ],
    highlights: [
      {
        icon: "home",
        title: "คุ้มครองบ้านและทรัพย์สิน",
        body: "ลดความเสี่ยงจากอัคคีภัย น้ำท่วม และความเสียหายอื่นๆ",
      },
    ],
  },
  {
    slug: "travel",
    title: "ประกันเดินทาง",
    excerpt: "ประกันเดินทางในประเทศและต่างประเทศ รวมถึงประกันกลุ่มทัวร์ คุ้มครองทุกทริป",
    group: "NONLIFE",
    categoryKey: "travel",
    tagLabel: "เดินทาง",
    tagColor: "#2980b9",
    pageUrl: "plan-travel.html",
    imageUrl: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&q=80",
    consultType: "travel",
    sortOrder: 2,
    stats: [
      { num: "ใน/ตปท.", label: "พื้นที่คุ้มครอง" },
      { num: "ทริปเดียว", label: "หรือรายปี" },
      { num: "กลุ่มทัวร์", label: "รองรับ" },
      { num: "ฉุกเฉิน", label: "ช่วยเหลือ" },
    ],
    highlights: [
      {
        icon: "plane",
        title: "อุ่นใจทุกการเดินทาง",
        body: "คุ้มครองทั้งทริปสั้นและรายปี ในประเทศและต่างประเทศ",
      },
    ],
  },
  {
    slug: "pet",
    title: "ประกันสัตว์เลี้ยง",
    excerpt: "ค่ารักษาพยาบาลสัตว์เลี้ยง คุ้มครองอุบัติเหตุ ดูแลน้องหมาน้องแมวอย่างอุ่นใจ",
    group: "NONLIFE",
    categoryKey: "pet",
    tagLabel: "สัตว์เลี้ยง",
    tagColor: "#27ae60",
    pageUrl: "plan-pet.html",
    imageUrl: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800&q=80",
    consultType: "pet",
    sortOrder: 3,
    stats: [
      { num: "หมา/แมว", label: "สัตว์เลี้ยง" },
      { num: "ค่ารักษา", label: "คุ้มครอง" },
      { num: "อุบัติเหตุ", label: "ครอบคลุม" },
      { num: "คลินิก", label: "เครือข่าย" },
    ],
    highlights: [
      {
        icon: "dog",
        title: "ดูแลน้องอย่างอุ่นใจ",
        body: "ช่วยแบ่งเบาค่ารักษาและอุบัติเหตุของสัตว์เลี้ยง",
      },
    ],
  },
  {
    slug: "group",
    title: "ประกันกลุ่มและ SME",
    excerpt: "ประกันกลุ่มพนักงาน ประกันภัยธุรกิจ SME และประกันความรับผิดชอบต่อบุคคลภายนอก",
    group: "NONLIFE",
    categoryKey: "biz",
    tagLabel: "กลุ่มและ SME",
    tagColor: "#8e44ad",
    pageUrl: "plan-group.html",
    imageUrl: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&q=80",
    consultType: "group",
    sortOrder: 4,
    stats: [
      { num: "พนักงาน", label: "ประกันกลุ่ม" },
      { num: "SME", label: "ธุรกิจ" },
      { num: "ความรับผิด", label: "บุคคลภายนอก" },
      { num: "องค์กร", label: "สวัสดิการ" },
    ],
    highlights: [
      {
        icon: "building-2",
        title: "ครบสำหรับองค์กร",
        body: "ออกแบบสวัสดิการและความคุ้มครองธุรกิจได้ตามขนาดองค์กร",
      },
    ],
  },
];

export const PublishStatusPublished = PublishStatus.PUBLISHED;
