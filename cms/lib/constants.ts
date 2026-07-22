import { PublishStatus, SectionType, MenuLocation, Role } from "@prisma/client";

export const publishStatusOptions: { value: PublishStatus; label: string }[] = [
  { value: "DRAFT", label: "ฉบับร่าง" },
  { value: "PUBLISHED", label: "เผยแพร่" },
  { value: "HIDDEN", label: "ซ่อน" },
];

export const sectionTypeOptions: { value: SectionType; label: string }[] = [
  { value: "HERO", label: "Hero" },
  { value: "ABOUT", label: "About" },
  { value: "SERVICE", label: "Service" },
  { value: "FEATURE", label: "Feature" },
  { value: "GALLERY", label: "Gallery" },
  { value: "REVIEW", label: "Review" },
  { value: "FAQ", label: "FAQ" },
  { value: "CONTACT", label: "Contact" },
  { value: "FOOTER", label: "Footer" },
  { value: "ONLINE_BUY", label: "Online Buy" },
  { value: "PLANS", label: "Plans" },
  { value: "CTA", label: "CTA" },
  { value: "STATS", label: "Stats" },
  { value: "PROCESS", label: "Process" },
  { value: "CUSTOM", label: "Custom" },
];

export const menuLocationOptions: { value: MenuLocation; label: string }[] = [
  { value: "HEADER", label: "Header" },
  { value: "FOOTER", label: "Footer" },
];

export const roleOptions: { value: Role; label: string }[] = [
  { value: "ADMIN", label: "Admin" },
  { value: "EDITOR", label: "Editor" },
];
