export type SeoCheck = {
  id: string;
  label: string;
  tip: string;
  passed: boolean;
  weight: number;
};

export type SeoScoreInput = {
  title: string;
  slug: string;
  excerpt: string;
  bodyHtml: string;
  metaTitle: string;
  metaDescription: string;
  hasCover: boolean;
};

function stripHtml(html: string) {
  return String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function countWords(text: string) {
  if (!text) return 0;
  // Thai has few spaces — count Latin words + CJK/Thai char clusters
  const latin = text.match(/[A-Za-z0-9]+/g)?.length || 0;
  const thai = text.replace(/[A-Za-z0-9\s\d\W_]+/g, "").length;
  // Approximate: every ~5 Thai chars ≈ 1 word
  return latin + Math.max(0, Math.round(thai / 5));
}

function countTags(html: string, tag: string) {
  const re = new RegExp(`<${tag}\\b`, "gi");
  return (html.match(re) || []).length;
}

function imagesWithAlt(html: string) {
  const imgs = html.match(/<img\b[^>]*>/gi) || [];
  const withAlt = imgs.filter((tag) => {
    const m = tag.match(/\balt\s*=\s*["']([^"']*)["']/i);
    return Boolean(m && m[1].trim());
  });
  return { total: imgs.length, withAlt: withAlt.length };
}

export function analyzeSeoContent(input: SeoScoreInput) {
  const title = (input.title || "").trim();
  const slug = (input.slug || "").trim();
  const excerpt = (input.excerpt || "").trim();
  const metaTitle = (input.metaTitle || "").trim() || title;
  const metaDescription = (input.metaDescription || "").trim() || excerpt;
  const plain = stripHtml(input.bodyHtml);
  const words = countWords(plain);
  const h2 = countTags(input.bodyHtml, "h2");
  const h3 = countTags(input.bodyHtml, "h3");
  const images = imagesWithAlt(input.bodyHtml);

  const checks: SeoCheck[] = [
    {
      id: "title",
      label: "หัวข้อมีความยาวเหมาะสม",
      tip: "แนะนำ 30–70 ตัวอักษร",
      passed: title.length >= 30 && title.length <= 70,
      weight: 12,
    },
    {
      id: "slug",
      label: "Slug เป็นภาษาอังกฤษและอ่านง่าย",
      tip: "ใช้ตัวพิมพ์เล็ก ตัวเลข และขีดกลาง เช่น news-seminar",
      passed: /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length >= 3,
      weight: 8,
    },
    {
      id: "excerpt",
      label: "มีคำโปรยสรุปเนื้อหา",
      tip: "แนะนำอย่างน้อย 50 ตัวอักษร",
      passed: excerpt.length >= 50,
      weight: 10,
    },
    {
      id: "meta-title",
      label: "SEO Title พร้อมใช้งาน",
      tip: "แนะนำ 30–60 ตัวอักษร (ใช้หัวข้อได้ถ้าเว้นว่าง)",
      passed: metaTitle.length >= 30 && metaTitle.length <= 60,
      weight: 12,
    },
    {
      id: "meta-desc",
      label: "SEO Description พร้อมใช้งาน",
      tip: "แนะนำ 120–160 ตัวอักษร",
      passed: metaDescription.length >= 120 && metaDescription.length <= 160,
      weight: 14,
    },
    {
      id: "body-length",
      label: "เนื้อหามีความยาวพอสำหรับ SEO",
      tip: "แนะนำอย่างน้อย ~300 คำ (หรือข้อความยาวพอสมควร)",
      passed: words >= 300 || plain.length >= 900,
      weight: 16,
    },
    {
      id: "headings",
      label: "มีหัวข้อย่อยในเนื้อหา (H2/H3)",
      tip: "แบ่งหัวข้อย่อยอย่างน้อย 1 หัวข้อ เพื่อโครงสร้างที่ดี",
      passed: h2 + h3 >= 1,
      weight: 12,
    },
    {
      id: "cover",
      label: "มีภาพปก",
      tip: "ช่วยให้แชร์โซเชียลและ SERP น่าสนใจขึ้น",
      passed: input.hasCover,
      weight: 8,
    },
    {
      id: "body-image",
      label: "มีภาพในเนื้อหาพร้อมคำอธิบาย (alt)",
      tip: "แทรกรูปอย่างน้อย 1 ภาพ และใส่ alt ให้ครบ",
      passed: images.total >= 1 && images.withAlt >= 1,
      weight: 8,
    },
  ];

  const totalWeight = checks.reduce((s, c) => s + c.weight, 0);
  const earned = checks.reduce((s, c) => s + (c.passed ? c.weight : 0), 0);
  const score = Math.round((earned / totalWeight) * 100);

  return {
    score,
    checks,
    stats: {
      titleLen: title.length,
      metaTitleLen: metaTitle.length,
      metaDescLen: metaDescription.length,
      excerptLen: excerpt.length,
      words,
      plainLen: plain.length,
      h2,
      h3,
      images: images.total,
      imagesWithAlt: images.withAlt,
    },
  };
}

export function seoScoreTone(score: number) {
  if (score >= 80) return "good" as const;
  if (score >= 50) return "ok" as const;
  return "poor" as const;
}
