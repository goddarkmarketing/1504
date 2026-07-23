export type StatItem = { id: string; num: string; label: string };
export type HighlightItem = { id: string; icon: string; title: string; body: string };
export type PlanInfoItem = { id: string; label: string; value: string };
export type SuitableItem = { id: string; title: string; body: string };
export type FaqItem = { id: string; q: string; a: string };
export type PlanCta = {
  title: string;
  body: string;
  primaryLabel: string;
  lineLabel: string;
  lineUrl: string;
};

export function uid() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function asArray(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  if (typeof value === "string" && value.trim()) return [value];
  return [];
}

export function parseStats(value: unknown): StatItem[] {
  return asArray(value).map((item) => {
    const row = (item || {}) as Record<string, unknown>;
    return {
      id: uid(),
      num: String(row.num ?? row.value ?? ""),
      label: String(row.label ?? ""),
    };
  });
}

export function parseHighlights(value: unknown): HighlightItem[] {
  return asArray(value).map((item) => {
    const row = (item || {}) as Record<string, unknown>;
    return {
      id: uid(),
      icon: String(row.icon ?? "shield-check"),
      title: String(row.title ?? ""),
      body: String(row.body ?? row.description ?? ""),
    };
  });
}

export function parsePlanInfo(value: unknown): PlanInfoItem[] {
  return asArray(value).map((item) => {
    const row = (item || {}) as Record<string, unknown>;
    return {
      id: uid(),
      label: String(row.label ?? row.key ?? ""),
      value: String(row.value ?? ""),
    };
  });
}

export function parseSuitable(value: unknown): SuitableItem[] {
  return asArray(value).map((item) => {
    if (typeof item === "string") return { id: uid(), title: item, body: "" };
    const row = (item || {}) as Record<string, unknown>;
    return {
      id: uid(),
      title: String(row.title ?? row.text ?? row.label ?? ""),
      body: String(row.body ?? row.description ?? ""),
    };
  });
}

export function parseFaq(value: unknown): FaqItem[] {
  return asArray(value).map((item) => {
    const row = (item || {}) as Record<string, unknown>;
    return {
      id: uid(),
      q: String(row.q ?? row.question ?? ""),
      a: String(row.a ?? row.answer ?? ""),
    };
  });
}

export function parseCta(value: unknown): PlanCta {
  const row = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  return {
    title: String(row.title ?? "สนใจแผนนี้?"),
    body: String(
      row.body ?? "ปรึกษาฟรี ไม่มีค่าใช้จ่าย รับใบเสนอราคาเปรียบเทียบจากหลายบริษัท"
    ),
    primaryLabel: String(row.primaryLabel ?? "ขอใบเสนอราคา"),
    lineLabel: String(row.lineLabel ?? "LINE @377oddcr"),
    lineUrl: String(row.lineUrl ?? "https://line.me/ti/p/@377oddcr"),
  };
}

/** Starter content matching the original plan-detail.html — used when CMS data is empty */
export function defaultPlanStats(): StatItem[] {
  return [
    { id: uid(), num: "ตลอดชีพ", label: "ระยะเวลาคุ้มครอง" },
    { id: uid(), num: "10-30 ปี", label: "ระยะชำระเบี้ย" },
    { id: uid(), num: "100,000+", label: "ลดหย่อนภาษี (บาท)" },
    { id: uid(), num: "1 เดือน+", label: "อายุรับประกัน" },
  ];
}

export function defaultPlanHighlights(): HighlightItem[] {
  return [
    {
      id: uid(),
      icon: "shield-check",
      title: "คุ้มครองชีวิตสูงสุด",
      body: "รับความคุ้มครองชีวิตตลอดอายุสัญญา ด้วยทุนประกันตั้งแต่ 100,000 บาทขึ้นไป",
    },
    {
      id: uid(),
      icon: "landmark",
      title: "วางแผนมรดกและภาษี",
      body: "ใช้กรมธรรม์เป็นเครื่องมือวางแผนส่งต่อทรัพย์สิน ไม่ต้องเสียภาษีมรดก",
    },
    {
      id: uid(),
      icon: "receipt",
      title: "ลดหย่อนภาษีได้",
      body: "เบี้ยประกันชีวิตสามารถนำไปลดหย่อนภาษีเงินได้สูงสุดตามที่กฎหมายกำหนด",
    },
    {
      id: uid(),
      icon: "piggy-bank",
      title: "รับเงินคืนเมื่อครบสัญญา",
      body: "บางแผนมีเงินปันผลหรือเงินคืนระหว่างสัญญา เพิ่มผลตอบแทนจากการออม",
    },
  ];
}

export function defaultPlanInfo(): PlanInfoItem[] {
  return [
    { id: uid(), label: "ประเภทประกัน", value: "ประกันชีวิตแบบตลอดชีพ / ชั่วระยะเวลา" },
    { id: uid(), label: "อายุรับประกัน", value: "1 เดือน - 70 ปี (ขึ้นอยู่กับแผน)" },
    { id: uid(), label: "ระยะเวลาคุ้มครอง", value: "ตลอดชีพ หรือ 10/15/20/25/30 ปี" },
    { id: uid(), label: "ระยะเวลาชำระเบี้ย", value: "5/10/15/20/30 ปี หรือจ่ายครั้งเดียว" },
    { id: uid(), label: "ทุนประกันขั้นต่ำ", value: "100,000 บาท" },
    { id: uid(), label: "สิทธิ์ลดหย่อนภาษี", value: "เบี้ยประกันชีวิตสูงสุด 100,000 บาท/ปี" },
    { id: uid(), label: "ผลประโยชน์กรณีเสียชีวิต", value: "จ่ายทุนประกันภัยให้ผู้รับผลประโยชน์" },
    {
      id: uid(),
      label: "สัญญาเพิ่มเติม",
      value: "สามารถแนบสัญญาสุขภาพ, อุบัติเหตุ, โรคร้ายแรง เพิ่มเติมได้",
    },
  ];
}

export function defaultPlanSuitable(): SuitableItem[] {
  return [
    {
      id: uid(),
      title: "ผู้ที่ต้องการสร้างมรดก",
      body: "ต้องการส่งต่อทรัพย์สินให้คนที่รักอย่างมั่นคง โดยไม่ต้องเสียภาษีมรดก",
    },
    {
      id: uid(),
      title: "หัวหน้าครอบครัว",
      body: "เป็นเสาหลักของครอบครัว ต้องการคุ้มครองรายได้เผื่อเหตุไม่คาดคิด",
    },
    {
      id: uid(),
      title: "ผู้ที่ต้องการลดหย่อนภาษี",
      body: "มีรายได้สูงและต้องการใช้สิทธิ์ลดหย่อนภาษีจากเบี้ยประกันชีวิต",
    },
    {
      id: uid(),
      title: "ผู้ที่มีหนี้สิน / สินเชื่อ",
      body: "ต้องการประกันชีวิตเพื่อคุ้มครองหนี้สิน ไม่ให้ภาระตกถึงครอบครัว",
    },
  ];
}

export function defaultPlanFaq(): FaqItem[] {
  return [
    {
      id: uid(),
      q: "ประกันชีวิตแบบตลอดชีพ ต่างจากแบบชั่วระยะเวลาอย่างไร?",
      a: "ประกันชีวิตแบบตลอดชีพจะคุ้มครองจนถึงอายุ 99 ปี มีเงินค่าเวนคืนกรมธรรม์ และเบี้ยจะสูงกว่า ส่วนแบบชั่วระยะเวลาจะคุ้มครองตามช่วงเวลาที่กำหนด (เช่น 10, 20, 30 ปี) เบี้ยถูกกว่าแต่ไม่มีเงินค่าเวนคืน",
    },
    {
      id: uid(),
      q: "เบี้ยประกันชีวิตเริ่มต้นเท่าไหร่?",
      a: "เบี้ยประกันชีวิตขึ้นอยู่กับอายุ เพศ ทุนประกัน และระยะเวลาชำระเบี้ย โดยทั่วไปสามารถเริ่มต้นได้ตั้งแต่หลักพันบาทต่อเดือน สามารถขอใบเสนอราคาเพื่อเปรียบเทียบแผนได้ฟรี",
    },
    {
      id: uid(),
      q: "สามารถลดหย่อนภาษีได้เท่าไหร่?",
      a: "เบี้ยประกันชีวิต (ที่มีระยะเวลาคุ้มครอง 10 ปีขึ้นไป) สามารถลดหย่อนภาษีเงินได้บุคคลธรรมดาได้สูงสุด 100,000 บาทต่อปี ตามประกาศกรมสรรพากร",
    },
    {
      id: uid(),
      q: "ต้องตรวจสุขภาพก่อนทำประกันไหม?",
      a: "ขึ้นอยู่กับทุนประกันและอายุผู้เอาประกัน ทุนประกันต่ำอาจไม่ต้องตรวจ แต่ทุนประกันสูงอาจต้องตรวจสุขภาพ หรือกรอกใบแถลงสุขภาพ",
    },
  ];
}

function orDefault<T>(parsed: T[], fallback: () => T[]): T[] {
  return parsed.length ? parsed : fallback();
}

/** Parse CMS JSON or fall back to starter content for the editor */
export function parseStatsOrDefault(value: unknown) {
  return orDefault(parseStats(value), defaultPlanStats);
}
export function parseHighlightsOrDefault(value: unknown) {
  return orDefault(parseHighlights(value), defaultPlanHighlights);
}
export function parsePlanInfoOrDefault(value: unknown) {
  return orDefault(parsePlanInfo(value), defaultPlanInfo);
}
export function parseSuitableOrDefault(value: unknown) {
  return orDefault(parseSuitable(value), defaultPlanSuitable);
}
export function parseFaqOrDefault(value: unknown) {
  return orDefault(parseFaq(value), defaultPlanFaq);
}

export function serializeStats(items: StatItem[]) {
  return items
    .filter((i) => i.num.trim() || i.label.trim())
    .map(({ num, label }) => ({ num, label }));
}

export function serializeHighlights(items: HighlightItem[]) {
  return items
    .filter((i) => i.title.trim() || i.body.trim())
    .map(({ icon, title, body }) => ({ icon, title, body }));
}

export function serializePlanInfo(items: PlanInfoItem[]) {
  return items
    .filter((i) => i.label.trim() || i.value.trim())
    .map(({ label, value }) => ({ label, value }));
}

export function serializeSuitable(items: SuitableItem[]) {
  return items
    .filter((i) => i.title.trim() || i.body.trim())
    .map(({ title, body }) => ({ title, body }));
}

export function serializeFaq(items: FaqItem[]) {
  return items
    .filter((i) => i.q.trim() || i.a.trim())
    .map(({ q, a }) => ({ q, a }));
}

export function serializeCta(cta: PlanCta) {
  return {
    title: cta.title.trim(),
    body: cta.body.trim(),
    primaryLabel: cta.primaryLabel.trim(),
    lineLabel: cta.lineLabel.trim(),
    lineUrl: cta.lineUrl.trim(),
  };
}

export function reorderById<T extends { id: string }>(
  items: T[],
  activeId: string,
  overId: string
): T[] {
  const from = items.findIndex((i) => i.id === activeId);
  const to = items.findIndex((i) => i.id === overId);
  if (from < 0 || to < 0 || from === to) return items;
  const next = [...items];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}
