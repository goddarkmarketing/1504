import type { SectionType } from "@prisma/client";
import type { SettingsMap } from "@/components/pages/section-settings-editor";

export function settingsKey(settings: SettingsMap) {
  return String(settings.key || "");
}

export function settingsVariant(settings: SettingsMap) {
  return String(settings.variant || "");
}

/** Home split-hero vs simple subpage hero (title + subtitle only). */
export function isSubpageHero(settings: SettingsMap) {
  return settingsVariant(settings) === "subpage";
}

/** Section-level `body` is only rendered for legal policy content. */
export function sectionUsesBody(type: SectionType, settings: SettingsMap) {
  return type === "CUSTOM" && settingsKey(settings) === "legal_body";
}

/**
 * When false, title is edited via settings (e.g. titleHtml) instead of the plain title field.
 */
export function sectionUsesTitle(type: SectionType, settings: SettingsMap) {
  if (sectionUsesBody(type, settings)) return true;
  if (type === "HERO" && !isSubpageHero(settings)) return false;
  if (type === "FEATURE") return false;
  if (type === "CUSTOM" && settingsKey(settings) === "quote_form") return false;
  if (type === "CUSTOM" && settingsKey(settings) === "career_pinned") return false;
  return true;
}

export function sectionUsesSubtitle(type: SectionType, settings: SettingsMap) {
  if (sectionUsesBody(type, settings)) return false;
  if (type === "CONTACT") return false;
  if (type === "REVIEW") return false;
  if (type === "CUSTOM") {
    const key = settingsKey(settings);
    if (key === "featured_heading" || key === "legal_body") return false;
  }
  return true;
}

export function sectionFieldHint(
  type: SectionType,
  settings: SettingsMap
): { title?: string; subtitle?: string; body?: string } {
  const key = settingsKey(settings);

  if (type === "HERO" && isSubpageHero(settings)) {
    return {
      title: "หัวข้อหลักของแบนเนอร์หน้า",
      subtitle: "คำอธิบายใต้หัวข้อ",
    };
  }

  if (type === "CUSTOM" && key === "legal_body") {
    return {
      title: "ชื่อส่วน (ใช้ในระบบ)",
      body: "เนื้อหาหลักของหน้านโยบาย — รองรับ HTML",
    };
  }

  if (type === "CUSTOM" && key === "featured_heading") {
    return { title: "หัวข้อส่วนบทความแนะนำ" };
  }

  if (type === "CUSTOM" && (key === "life_intro" || key === "nonlife_intro")) {
    return {
      title: "หัวข้อส่วน",
      subtitle: "คำอธิบายใต้หัวข้อ",
    };
  }

  if (type === "CUSTOM" && key === "list_heading") {
    return {
      title: "หัวข้อรายการบทความ",
      subtitle: "คำอธิบายใต้หัวข้อ",
    };
  }

  if (type === "CUSTOM" && key === "client_videos") {
    return {
      title: "หัวข้อส่วนวิดีโอ",
      subtitle: "คำอธิบายใต้หัวข้อ",
    };
  }

  if (type === "CUSTOM" && key === "articles_teaser") {
    return {
      title: "หัวข้อส่วนบทความ",
      subtitle: "คำอธิบายใต้หัวข้อ",
    };
  }

  if (type === "CUSTOM" && key === "career_pinned") {
    return {
      subtitle: "คำอธิบายใต้หัวข้อหลัก",
    };
  }

  if (type === "CONTACT") {
    return { title: "หัวข้อฟอร์มติดต่อ" };
  }

  if (type === "FEATURE") {
    return { subtitle: "ป้ายเล็กเหนือหัวข้อ (เช่น “ทำไมถึงต้องเลือกเรา”)" };
  }

  return {
    title: "หัวข้อส่วน — แสดงเป็นหัวข้อหลักบนหน้าเว็บ",
    subtitle: "คำอธิบายสั้น — แสดงใต้หัวข้อ",
  };
}
