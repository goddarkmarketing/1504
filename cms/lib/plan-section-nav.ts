export type PlanSectionNavKey =
  | "overview"
  | "highlights"
  | "planInfo"
  | "suitable"
  | "faq"
  | "cta";

export type PlanSectionNavItem = {
  label: string;
  visible: boolean;
};

export type PlanSectionNav = Record<PlanSectionNavKey, PlanSectionNavItem>;

/** Keys that appear in the left sidebar */
export const PLAN_SIDEBAR_NAV_KEYS: PlanSectionNavKey[] = [
  "overview",
  "highlights",
  "planInfo",
  "suitable",
  "faq",
];

export const PLAN_SECTION_NAV_KEYS: PlanSectionNavKey[] = [
  ...PLAN_SIDEBAR_NAV_KEYS,
  "cta",
];

export const DEFAULT_PLAN_SECTION_NAV: PlanSectionNav = {
  overview: { label: "ภาพรวม", visible: true },
  highlights: { label: "จุดเด่น", visible: true },
  planInfo: { label: "ข้อมูลแผน", visible: true },
  suitable: { label: "เหมาะกับใคร", visible: true },
  faq: { label: "คำถามที่พบบ่อย", visible: true },
  cta: { label: "สนใจแผนนี้", visible: true },
};

/** DOM data-section / element id (kebab for planInfo) */
export function sectionNavDomId(key: PlanSectionNavKey): string {
  return key === "planInfo" ? "plan-info" : key;
}

export function parsePlanSectionNav(value: unknown): PlanSectionNav {
  const raw =
    value && typeof value === "object" && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : {};

  const result = { ...DEFAULT_PLAN_SECTION_NAV };

  for (const key of PLAN_SECTION_NAV_KEYS) {
    const item = raw[key];
    const fallback = DEFAULT_PLAN_SECTION_NAV[key];
    if (!item || typeof item !== "object") {
      result[key] = { ...fallback };
      continue;
    }
    const row = item as Record<string, unknown>;
    const label = String(row.label ?? "").trim() || fallback.label;
    const visible = row.visible === false ? false : true;
    result[key] = { label, visible };
  }

  return result;
}
