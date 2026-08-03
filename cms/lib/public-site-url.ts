/**
 * Resolve the public static-site origin for CMS visual previews.
 * Never return the CMS admin origin — that causes Next.js 404 in the iframe.
 */
export function resolvePublicSiteUrl(cmsOrigin?: string) {
  const cms = (cmsOrigin || "").replace(/\/$/, "");
  const env = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");

  if (isLocalHost(cms) || isLocalHost(env)) {
    return "http://localhost/1504";
  }

  if (env && !sameOrigin(env, cms) && !looksLikeCmsHost(env)) {
    return env;
  }

  // cms.example.com → https://example.com
  try {
    if (cms) {
      const u = new URL(cms);
      if (u.hostname.startsWith("cms.")) {
        u.hostname = u.hostname.slice(4);
        return u.origin;
      }
    }
  } catch {
    /* ignore */
  }

  if (env) return env;
  return "https://kaewealthcenter.com";
}

function isLocalHost(value: string) {
  return /localhost|127\.0\.0\.1|192\.168\.|10\./i.test(value);
}

function looksLikeCmsHost(value: string) {
  try {
    return new URL(value).hostname.startsWith("cms.");
  } catch {
    return /\/\/cms\./i.test(value);
  }
}

function sameOrigin(a: string, b: string) {
  if (!a || !b) return false;
  try {
    return new URL(a).origin === new URL(b).origin;
  } catch {
    return a.replace(/\/$/, "") === b.replace(/\/$/, "");
  }
}
