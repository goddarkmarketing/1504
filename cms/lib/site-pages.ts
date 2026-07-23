export type CollectionEntityType = "plan" | "article";

export type LockedBlock = {
  /** Selector relative to section root, or global if starts with # or . at page level */
  selector: string;
  label: string;
  /** @deprecated prefer entityType — kept for fallback links */
  adminPath: string;
  entityType: CollectionEntityType;
};

export type SitePageConfig = {
  slug: string;
  title: string;
  navLabel: string;
  frontendFile: string;
  lockedBlocks: LockedBlock[];
};

export const sitePages: SitePageConfig[] = [
  {
    slug: "home",
    title: "หน้าแรก",
    navLabel: "หน้าแรก",
    frontendFile: "index.html",
    lockedBlocks: [
      {
        selector: ".recommended-plans-grid",
        label: "การ์ดแผนประกัน",
        adminPath: "/plans",
        entityType: "plan",
      },
      {
        selector: ".articles-cards-grid",
        label: "การ์ดบทความ",
        adminPath: "/articles",
        entityType: "article",
      },
    ],
  },
  {
    slug: "services",
    title: "บริการของเรา",
    navLabel: "บริการของเรา",
    frontendFile: "services.html",
    lockedBlocks: [
      {
        selector: "#life-insurance .life-cards-grid",
        label: "การ์ดประกันชีวิต",
        adminPath: "/plans",
        entityType: "plan",
      },
      {
        selector: "#nonlife-insurance .life-cards-grid",
        label: "การ์ดประกันวินาศภัย",
        adminPath: "/plans",
        entityType: "plan",
      },
    ],
  },
  {
    slug: "articles",
    title: "บทความและความรู้",
    navLabel: "บทความและความรู้",
    frontendFile: "articles.html",
    lockedBlocks: [
      {
        selector: "#featuredTrack",
        label: "บทความแนะนำ",
        adminPath: "/articles",
        entityType: "article",
      },
      {
        selector: ".articles-grid",
        label: "รายการบทความ",
        adminPath: "/articles",
        entityType: "article",
      },
    ],
  },
  {
    slug: "reviews",
    title: "ข่าวสาร / กิจกรรม",
    navLabel: "ข่าวสาร/กิจกรรม",
    frontendFile: "reviews.html",
    lockedBlocks: [
      {
        selector: ".news-highlight",
        label: "ข่าวเด่น",
        adminPath: "/news",
        entityType: "article",
      },
      {
        selector: ".portfolio-section",
        label: "ผลงาน / กิจกรรม",
        adminPath: "/news",
        entityType: "article",
      },
      {
        selector: "#career-articles",
        label: "บทความรับสมัคร",
        adminPath: "/news",
        entityType: "article",
      },
      {
        selector: "#claim-reviews",
        label: "รีวิวการเคลม",
        adminPath: "/news",
        entityType: "article",
      },
    ],
  },
  {
    slug: "contact",
    title: "ติดต่อเรา",
    navLabel: "ติดต่อเรา",
    frontendFile: "contact.html",
    lockedBlocks: [],
  },
  {
    slug: "privacy",
    title: "นโยบายส่วนบุคคล",
    navLabel: "นโยบายส่วนบุคคล",
    frontendFile: "privacy.html",
    lockedBlocks: [],
  },
];

export const previewSitePages = sitePages.filter((p) =>
  ["home", "services", "articles", "reviews", "contact"].includes(p.slug)
);

export function getSitePage(slug: string) {
  return sitePages.find((p) => p.slug === slug);
}

export function frontendPreviewUrl(slug: string, cmsOrigin: string) {
  const page = getSitePage(slug);
  if (!page) return "";
  let base = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "";
  if (!base || /localhost|127\.0\.0\.1/.test(cmsOrigin)) {
    base = "http://localhost/1504";
  }
  const admin = cmsOrigin.replace(/\/$/, "");
  return `${base}/${page.frontendFile}?cms_preview=1&cms_admin=${encodeURIComponent(admin)}`;
}
