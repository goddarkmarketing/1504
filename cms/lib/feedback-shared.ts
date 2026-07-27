export type FeedbackStatus = "pending" | "in-progress" | "completed" | "rejected";
export type FeedbackCategory =
  | "text"
  | "image"
  | "layout"
  | "color"
  | "function"
  | "mobile"
  | "other";
export type FeedbackPriority = "low" | "medium" | "high";

export type FeedbackItem = {
  id: string;
  page: string;
  url: string;
  route: string;
  section: string;
  feedbackId: string;
  selector: string;
  elementTag: string;
  elementText: string;
  componentName: string;
  comment: string;
  category: FeedbackCategory | string;
  priority: FeedbackPriority | string;
  clientName: string;
  status: FeedbackStatus;
  screenshot: string;
  boundingRect: {
    x: number;
    y: number;
    width: number;
    height: number;
    top: number;
    left: number;
  };
  viewport: { width: number; height: number };
  scrollPosition: { x: number; y: number };
  createdAt: string;
  updatedAt?: string;
};

export const CATEGORY_LABELS: Record<string, string> = {
  text: "ข้อความ",
  image: "รูปภาพ",
  layout: "Layout",
  color: "สี",
  function: "ฟังก์ชัน",
  mobile: "Mobile",
  other: "อื่น ๆ",
};

export const PRIORITY_LABELS: Record<string, string> = {
  low: "ต่ำ",
  medium: "ปานกลาง",
  high: "สูง",
};

export const STATUS_LABELS: Record<FeedbackStatus, string> = {
  pending: "รอดำเนินการ",
  "in-progress": "กำลังแก้ไข",
  completed: "เสร็จสิ้น",
  rejected: "ปฏิเสธ",
};
