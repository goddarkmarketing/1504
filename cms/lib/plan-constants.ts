import { PlanGroup, PublishStatus } from "@prisma/client";

export const planGroupOptions: { value: PlanGroup; label: string }[] = [
  { value: "LIFE", label: "ประกันชีวิต" },
  { value: "NONLIFE", label: "ประกันวินาศภัย" },
];

export const planCategoryOptions: {
  value: string;
  label: string;
  group: PlanGroup;
}[] = [
  { value: "life", label: "คุ้มครองชีวิต / มรดก", group: "LIFE" },
  { value: "health", label: "สุขภาพ / โรคร้ายแรง", group: "LIFE" },
  { value: "accident", label: "อุบัติเหตุ", group: "LIFE" },
  { value: "saving", label: "ออมทรัพย์ / ลดหย่อนภาษี", group: "LIFE" },
  { value: "retire", label: "บำนาญ / เกษียณ", group: "LIFE" },
  { value: "child", label: "ประกันเพื่อลูกรัก", group: "LIFE" },
  { value: "invest", label: "ควบการลงทุน", group: "LIFE" },
  { value: "car", label: "รถยนต์ / พรบ.", group: "NONLIFE" },
  { value: "home", label: "บ้านและอัคคีภัย", group: "NONLIFE" },
  { value: "travel", label: "เดินทาง", group: "NONLIFE" },
  { value: "pet", label: "สัตว์เลี้ยง", group: "NONLIFE" },
  { value: "biz", label: "กลุ่มและ SME", group: "NONLIFE" },
  { value: "other", label: "อื่นๆ", group: "NONLIFE" },
];

export { PublishStatus };
