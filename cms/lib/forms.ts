export type FormOption = {
  value: string;
  label: string;
  icon?: string;
};

export type FormFieldConfig = {
  name: string;
  label: string;
  placeholder?: string;
  required?: boolean;
  enabled?: boolean;
};

export type LeadFormConfig = {
  id: "consult" | "contact" | "quote";
  title: string;
  subtitle?: string;
  submitLabel: string;
  successMessage: string;
  fields: FormFieldConfig[];
  insuranceOptions: FormOption[];
  planOptions?: FormOption[];
  plansLabel?: string;
};

export const FORM_SETTING_KEYS = {
  consult: "form_consult",
  contact: "form_contact",
  quote: "form_quote",
} as const;

export type FormKind = keyof typeof FORM_SETTING_KEYS;

const DEFAULT_INSURANCE: FormOption[] = [
  { value: "life", label: "ประกันชีวิต" },
  { value: "health", label: "ประกันสุขภาพ" },
  { value: "car", label: "ประกันรถยนต์" },
  { value: "home", label: "ประกันบ้าน" },
  { value: "savings", label: "ออมทรัพย์" },
  { value: "other", label: "อื่น ๆ" },
];

const DEFAULT_PLANS: FormOption[] = [
  { value: "life", label: "ประกันชีวิต", icon: "umbrella" },
  { value: "health", label: "สุขภาพ", icon: "heart-pulse" },
  { value: "saving", label: "ออมทรัพย์", icon: "piggy-bank" },
  { value: "car", label: "รถยนต์", icon: "car" },
  { value: "home", label: "บ้าน", icon: "home" },
  { value: "travel", label: "เดินทาง", icon: "plane" },
];

export const DEFAULT_FORMS: Record<FormKind, LeadFormConfig> = {
  consult: {
    id: "consult",
    title: "นัดหมายรับคำปรึกษาฟรี",
    subtitle: "",
    submitLabel: "ส่งข้อมูล",
    successMessage: "ส่งข้อมูลเรียบร้อยแล้ว เราจะติดต่อกลับโดยเร็วที่สุด",
    fields: [
      { name: "name", label: "ชื่อ - นามสกุล", placeholder: "กรอกชื่อ-นามสกุล", required: true, enabled: true },
      { name: "phone", label: "เบอร์โทรศัพท์", placeholder: "08X-XXX-XXXX", required: true, enabled: true },
      { name: "email", label: "อีเมล", placeholder: "example@email.com", required: false, enabled: true },
      { name: "insurance", label: "ประเภทประกันที่สนใจ", placeholder: "เลือกประเภทประกัน", required: false, enabled: true },
      { name: "details", label: "รายละเอียดเพิ่มเติม (ถ้ามี)", placeholder: "บอกความต้องการของคุณ...", required: false, enabled: true },
    ],
    insuranceOptions: DEFAULT_INSURANCE,
  },
  contact: {
    id: "contact",
    title: "นัดหมายรับคำปรึกษาฟรี",
    subtitle: "",
    submitLabel: "ส่งข้อมูล",
    successMessage: "ส่งข้อมูลเรียบร้อยแล้ว เราจะติดต่อกลับโดยเร็วที่สุด",
    fields: [
      { name: "name", label: "ชื่อ - นามสกุล", placeholder: "กรอกชื่อ-นามสกุล", required: true, enabled: true },
      { name: "phone", label: "เบอร์โทรศัพท์", placeholder: "08X-XXX-XXXX", required: true, enabled: true },
      { name: "email", label: "อีเมล", placeholder: "example@email.com", required: false, enabled: true },
      { name: "insurance", label: "ประเภทประกันที่สนใจ", placeholder: "เลือกประเภทประกัน", required: false, enabled: true },
      { name: "details", label: "รายละเอียดเพิ่มเติม (ถ้ามี)", placeholder: "บอกความต้องการของคุณ...", required: false, enabled: true },
    ],
    insuranceOptions: DEFAULT_INSURANCE,
  },
  quote: {
    id: "quote",
    title: "ขอใบเสนอราคา",
    subtitle: "เลือกแผนที่สนใจ แล้วกรอกข้อมูลด้านล่าง",
    submitLabel: "ส่งข้อมูล",
    successMessage: "ส่งข้อมูลเรียบร้อยแล้ว เราจะติดต่อกลับโดยเร็วที่สุด",
    plansLabel: "เลือกแผนประกันที่สนใจ",
    fields: [
      { name: "name", label: "ชื่อ-นามสกุล", placeholder: "กรอกชื่อ-นามสกุล", required: true, enabled: true },
      { name: "phone", label: "เบอร์โทรศัพท์", placeholder: "0xx-xxx-xxxx", required: true, enabled: true },
      { name: "line", label: "LINE ID (ถ้ามี)", placeholder: "@line_id หรือ เบอร์โทร", required: false, enabled: true },
      { name: "details", label: "รายละเอียดเพิ่มเติม", placeholder: "เช่น งบประมาณ ความคุ้มครองที่ต้องการ ฯลฯ", required: false, enabled: true },
    ],
    insuranceOptions: [],
    planOptions: DEFAULT_PLANS,
  },
};

export const FORM_META: Record<
  FormKind,
  { title: string; description: string }
> = {
  consult: {
    title: "ฟอร์มนัดหมายปรึกษา",
    description: "ป๊อปอัปขอคำปรึกษาที่ใช้ทั่วทั้งเว็บไซต์",
  },
  contact: {
    title: "ฟอร์มหน้าติดต่อเรา",
    description: "ฟอร์มในหน้าติดต่อเรา (contact.html)",
  },
  quote: {
    title: "ฟอร์มขอใบเสนอราคา",
    description: "ฟอร์มในหน้าบริการ / บทความ",
  },
};

function isObject(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function mergeFields(
  defaults: FormFieldConfig[],
  incoming: unknown
): FormFieldConfig[] {
  if (!Array.isArray(incoming)) return defaults.map((f) => ({ ...f }));
  const byName = new Map(
    incoming
      .filter((f): f is Record<string, unknown> => isObject(f) && typeof f.name === "string")
      .map((f) => [String(f.name), f])
  );
  return defaults.map((def) => {
    const raw = byName.get(def.name);
    if (!raw) return { ...def };
    return {
      ...def,
      label: typeof raw.label === "string" ? raw.label : def.label,
      placeholder:
        typeof raw.placeholder === "string" ? raw.placeholder : def.placeholder,
      required: typeof raw.required === "boolean" ? raw.required : def.required,
      enabled: typeof raw.enabled === "boolean" ? raw.enabled : def.enabled,
    };
  });
}

function mergeOptions(defaults: FormOption[], incoming: unknown): FormOption[] {
  if (!Array.isArray(incoming) || !incoming.length) {
    return defaults.map((o) => ({ ...o }));
  }
  return incoming
    .filter((o): o is Record<string, unknown> => isObject(o))
    .map((o, i) => ({
      value: typeof o.value === "string" && o.value ? o.value : `option-${i + 1}`,
      label: typeof o.label === "string" ? o.label : String(o.value || `ตัวเลือก ${i + 1}`),
      icon: typeof o.icon === "string" ? o.icon : defaults[i]?.icon,
    }));
}

export function normalizeFormConfig(
  kind: FormKind,
  raw: unknown
): LeadFormConfig {
  const base = DEFAULT_FORMS[kind];
  if (!isObject(raw)) {
    return {
      ...base,
      fields: base.fields.map((f) => ({ ...f })),
      insuranceOptions: base.insuranceOptions.map((o) => ({ ...o })),
      planOptions: base.planOptions?.map((o) => ({ ...o })),
    };
  }

  return {
    ...base,
    title: typeof raw.title === "string" && raw.title.trim() ? raw.title.trim() : base.title,
    subtitle:
      typeof raw.subtitle === "string" ? raw.subtitle : base.subtitle || "",
    submitLabel:
      typeof raw.submitLabel === "string" && raw.submitLabel.trim()
        ? raw.submitLabel.trim()
        : base.submitLabel,
    successMessage:
      typeof raw.successMessage === "string" && raw.successMessage.trim()
        ? raw.successMessage.trim()
        : base.successMessage,
    plansLabel:
      typeof raw.plansLabel === "string" ? raw.plansLabel : base.plansLabel,
    fields: mergeFields(base.fields, raw.fields),
    insuranceOptions: mergeOptions(base.insuranceOptions, raw.insuranceOptions),
    planOptions:
      kind === "quote"
        ? mergeOptions(base.planOptions || [], raw.planOptions)
        : undefined,
  };
}

export function sanitizeFormConfig(
  kind: FormKind,
  raw: unknown
): LeadFormConfig {
  return normalizeFormConfig(kind, raw);
}
