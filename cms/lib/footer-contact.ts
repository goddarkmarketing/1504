import type { PrismaClient } from "@prisma/client";

export type FooterSocialIcon =
  | "facebook"
  | "line"
  | "tiktok"
  | "instagram"
  | "youtube"
  | "email"
  | "phone"
  | "website";

export type FooterSocialItem = {
  id: string;
  icon: FooterSocialIcon;
  url: string;
};

export type FooterAgentContact = {
  title: string;
  name: string;
  role: string;
  company: string;
  phone: string;
  license: string;
  socials: FooterSocialItem[];
};

export const FOOTER_AGENT_SETTING_KEY = "footer_agent";

export const FOOTER_SOCIAL_ICON_OPTIONS: {
  value: FooterSocialIcon;
  label: string;
}[] = [
  { value: "facebook", label: "Facebook" },
  { value: "line", label: "LINE" },
  { value: "tiktok", label: "TikTok" },
  { value: "instagram", label: "Instagram" },
  { value: "youtube", label: "YouTube" },
  { value: "email", label: "อีเมล" },
  { value: "phone", label: "โทรศัพท์" },
  { value: "website", label: "เว็บไซต์" },
];

export const DEFAULT_FOOTER_SOCIALS: FooterSocialItem[] = [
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
];

export const DEFAULT_FOOTER_AGENT: FooterAgentContact = {
  title: "ติดต่อตัวแทน",
  name: "กมลวรรณ นันทเสน",
  role: "ตัวแทนประกันชีวิต",
  company: "ไทยประกันชีวิต จำกัด (มหาชน)",
  phone: "088-150-9596",
  license: "6501048470",
  socials: DEFAULT_FOOTER_SOCIALS,
};

function newSocialId() {
  return `social-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function isSocialIcon(value: unknown): value is FooterSocialIcon {
  return FOOTER_SOCIAL_ICON_OPTIONS.some((o) => o.value === value);
}

function parseSocials(value: unknown, legacy: Record<string, unknown>): FooterSocialItem[] {
  if (Array.isArray(value)) {
    return value
      .map((raw, index) => {
        if (!raw || typeof raw !== "object") return null;
        const item = raw as Record<string, unknown>;
        const icon = isSocialIcon(item.icon) ? item.icon : "website";
        const url = String(item.url || "").trim();
        if (!url) return null;
        return {
          id: String(item.id || `social-${index}`),
          icon,
          url,
        } satisfies FooterSocialItem;
      })
      .filter((item): item is FooterSocialItem => Boolean(item));
  }

  // Migrate old fixed fields
  const legacySocials: FooterSocialItem[] = [];
  const facebookUrl = String(legacy.facebookUrl || "").trim();
  const lineUrl = String(legacy.lineUrl || "").trim();
  const tiktokUrl = String(legacy.tiktokUrl || "").trim();
  const email = String(legacy.email || "").trim();
  if (facebookUrl) {
    legacySocials.push({ id: "social-fb", icon: "facebook", url: facebookUrl });
  }
  if (lineUrl) {
    legacySocials.push({ id: "social-line", icon: "line", url: lineUrl });
  }
  if (tiktokUrl) {
    legacySocials.push({ id: "social-tiktok", icon: "tiktok", url: tiktokUrl });
  }
  if (email) {
    legacySocials.push({ id: "social-email", icon: "email", url: email });
  }
  return legacySocials.length ? legacySocials : DEFAULT_FOOTER_SOCIALS;
}

export function createBlankFooterSocial(
  icon: FooterSocialIcon = "facebook"
): FooterSocialItem {
  return { id: newSocialId(), icon, url: "" };
}

export function parseFooterAgent(value: unknown): FooterAgentContact {
  const obj =
    value && typeof value === "object" && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : {};

  return {
    title: String(obj.title ?? DEFAULT_FOOTER_AGENT.title),
    name: String(obj.name ?? DEFAULT_FOOTER_AGENT.name),
    role: String(obj.role ?? DEFAULT_FOOTER_AGENT.role),
    company: String(obj.company ?? DEFAULT_FOOTER_AGENT.company),
    phone: String(obj.phone ?? DEFAULT_FOOTER_AGENT.phone),
    license: String(obj.license ?? DEFAULT_FOOTER_AGENT.license),
    socials: parseSocials(obj.socials, obj),
  };
}

export async function ensureFooterAgentSetting(
  prisma: PrismaClient
): Promise<FooterAgentContact> {
  const existing = await prisma.siteSetting.findUnique({
    where: { key: FOOTER_AGENT_SETTING_KEY },
  });
  if (existing) {
    const parsed = parseFooterAgent(existing.value);
    // Persist migrated socials shape when upgrading from legacy fields
    const raw = existing.value as Record<string, unknown> | null;
    if (raw && !Array.isArray(raw.socials)) {
      await prisma.siteSetting.update({
        where: { key: FOOTER_AGENT_SETTING_KEY },
        data: { value: parsed },
      });
    }
    return parsed;
  }

  await prisma.siteSetting.create({
    data: { key: FOOTER_AGENT_SETTING_KEY, value: DEFAULT_FOOTER_AGENT },
  });
  return DEFAULT_FOOTER_AGENT;
}
