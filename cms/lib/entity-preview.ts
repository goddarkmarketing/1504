/** Build frontend preview URLs for plan / article detail pages. */

const FALLBACK_PLAN_HTML = "plan-detail.html";

/** Static plan templates that ship with the site */
const KNOWN_PLAN_HTML = new Set([
  "plan-detail.html",
  "plan-health.html",
  "plan-accident.html",
  "plan-saving.html",
  "plan-retire.html",
  "plan-child.html",
  "plan-invest.html",
  "plan-car.html",
  "plan-home.html",
  "plan-travel.html",
  "plan-pet.html",
  "plan-group.html",
]);

function siteBase(cmsOrigin: string) {
  let base = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "";
  if (!base || /localhost|127\.0\.0\.1|192\.168\.|10\./.test(cmsOrigin)) {
    base = "http://localhost/1504";
  }
  return base;
}

/**
 * Use an HTML file that actually exists under the static site.
 * Missing files (e.g. plan-test.html) get rewritten by XAMPP/Laravel
 * root .htaccess into a broken PHP app — always fall back safely.
 */
export function resolvePlanHtmlFile(pageUrl: string) {
  const file =
    (pageUrl || FALLBACK_PLAN_HTML).replace(/^\//, "").split("?")[0] ||
    FALLBACK_PLAN_HTML;

  if (KNOWN_PLAN_HTML.has(file)) return file;

  // Server-only: check the filesystem for custom templates
  if (typeof window === "undefined") {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const fs = require("fs") as typeof import("fs");
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const path = require("path") as typeof import("path");
      const siteRoot = path.join(process.cwd(), "..");
      if (fs.existsSync(path.join(siteRoot, file))) return file;
    } catch {
      /* ignore */
    }
  }

  return FALLBACK_PLAN_HTML;
}

function withPreviewParams(url: string, cmsOrigin: string) {
  const admin = cmsOrigin.replace(/\/$/, "");
  const sep = url.includes("?") ? "&" : "?";
  return `${url}${sep}cms_preview=1&cms_admin=${encodeURIComponent(admin)}`;
}

export function planDetailPreviewUrl(
  plan: { slug: string; pageUrl: string },
  cmsOrigin: string
) {
  const base = siteBase(cmsOrigin);
  const file = resolvePlanHtmlFile(plan.pageUrl);
  return withPreviewParams(
    `${base}/${file}?slug=${encodeURIComponent(plan.slug)}`,
    cmsOrigin
  );
}

export function articleDetailPreviewUrl(slug: string, cmsOrigin: string) {
  const base = siteBase(cmsOrigin);
  return withPreviewParams(
    `${base}/article-detail.html?id=${encodeURIComponent(slug)}`,
    cmsOrigin
  );
}

export function newsDetailPreviewUrl(
  slug: string,
  cmsOrigin: string,
  type: "news" | "career" = "news"
) {
  const base = siteBase(cmsOrigin);
  return withPreviewParams(
    `${base}/reviews-detail.html?type=${encodeURIComponent(type)}&id=${encodeURIComponent(slug)}`,
    cmsOrigin
  );
}

export function stripPreviewParams(url: string) {
  try {
    const u = new URL(url);
    u.searchParams.delete("cms_preview");
    u.searchParams.delete("cms_admin");
    u.searchParams.delete("_t");
    return u.toString();
  } catch {
    return url;
  }
}

/** Client-safe site URL for "ดูตัวอย่าง" / open site links */
export function buildSitePlanUrl(pageUrl: string, slug?: string) {
  const envBase = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "";
  let site = envBase || "http://localhost/1504";
  if (
    typeof window !== "undefined" &&
    /localhost|127\.0\.0\.1/.test(window.location.hostname)
  ) {
    site = "http://localhost/1504";
  } else if (!envBase || /localhost|127\.0\.0\.1/.test(envBase)) {
    site = "http://localhost/1504";
  }
  const raw =
    (pageUrl || FALLBACK_PLAN_HTML).replace(/^\//, "").split("?")[0] ||
    FALLBACK_PLAN_HTML;
  const file = KNOWN_PLAN_HTML.has(raw) ? raw : FALLBACK_PLAN_HTML;
  const url = `${site}/${file}`;
  if (!slug) return url;
  const sep = url.includes("?") ? "&" : "?";
  return `${url}${sep}slug=${encodeURIComponent(slug)}`;
}
