import "server-only";

import { promises as fs } from "fs";
import path from "path";
import {
  CATEGORY_LABELS,
  PRIORITY_LABELS,
  STATUS_LABELS,
  type FeedbackItem,
  type FeedbackStatus,
} from "@/lib/feedback-shared";

export type {
  FeedbackStatus,
  FeedbackCategory,
  FeedbackPriority,
  FeedbackItem,
} from "@/lib/feedback-shared";

export {
  CATEGORY_LABELS,
  PRIORITY_LABELS,
  STATUS_LABELS,
} from "@/lib/feedback-shared";

/** Project-root /feedback (sibling of cms/) */
export function feedbackRootDir() {
  const candidates = [
    path.resolve(process.cwd(), "..", "feedback"),
    path.resolve(process.cwd(), "feedback"),
  ];
  return candidates[0];
}

export function feedbackImagesDir() {
  return path.join(feedbackRootDir(), "images");
}

export function feedbackJsonPath() {
  return path.join(feedbackRootDir(), "feedback.json");
}

export function feedbackMdPath() {
  return path.join(feedbackRootDir(), "FEEDBACK.md");
}

async function ensureDirs() {
  await fs.mkdir(feedbackImagesDir(), { recursive: true });
}

export async function readFeedbackList(): Promise<FeedbackItem[]> {
  await ensureDirs();
  try {
    const raw = await fs.readFile(feedbackJsonPath(), "utf8");
    const data = JSON.parse(raw);
    if (Array.isArray(data)) return data as FeedbackItem[];
    if (data && Array.isArray(data.items)) return data.items as FeedbackItem[];
    return [];
  } catch {
    return [];
  }
}

export async function writeFeedbackList(items: FeedbackItem[]) {
  await ensureDirs();
  await fs.writeFile(
    feedbackJsonPath(),
    JSON.stringify(items, null, 2),
    "utf8"
  );
  await writeFeedbackMarkdown(items);
}

export function nextFeedbackId(items: FeedbackItem[]) {
  let max = 0;
  for (const item of items) {
    const m = /^FB-(\d+)$/i.exec(item.id || "");
    if (m) max = Math.max(max, Number(m[1]));
  }
  return `FB-${String(max + 1).padStart(3, "0")}`;
}

export function buildFeedbackMarkdown(items: FeedbackItem[]) {
  const lines = ["# รายการแก้ไขจากลูกค้า", ""];
  if (!items.length) {
    lines.push("_ยังไม่มีรายการแก้ไข_");
    lines.push("");
    return lines.join("\n");
  }

  for (const item of items) {
    lines.push(`## ${item.id}`);
    lines.push(`- หน้า: ${item.page || "-"}`);
    lines.push(`- URL: ${item.url || "-"}`);
    lines.push(`- ส่วน: ${item.section || item.feedbackId || "-"}`);
    lines.push(`- Selector: \`${item.selector || "-"}\``);
    lines.push(
      `- ประเภท: ${CATEGORY_LABELS[item.category] || item.category || "-"}`
    );
    lines.push(
      `- ความสำคัญ: ${PRIORITY_LABELS[item.priority] || item.priority || "-"}`
    );
    lines.push(
      `- สถานะ: ${STATUS_LABELS[item.status as FeedbackStatus] || item.status}`
    );
    if (item.clientName) lines.push(`- ผู้แจ้ง: ${item.clientName}`);
    lines.push(`- วันที่: ${item.createdAt || "-"}`);
    lines.push("");
    lines.push("### รายละเอียด");
    lines.push(item.comment || "-");
    lines.push("");
    if (item.screenshot) {
      const file = path.basename(item.screenshot);
      lines.push("### รูปภาพ");
      lines.push(`![${item.id}](./images/${file})`);
      lines.push("");
    }
  }
  return lines.join("\n");
}

export async function writeFeedbackMarkdown(items: FeedbackItem[]) {
  await ensureDirs();
  await fs.writeFile(feedbackMdPath(), buildFeedbackMarkdown(items), "utf8");
}

export async function saveScreenshotPng(id: string, dataUrl: string) {
  await ensureDirs();
  const match = /^data:image\/png;base64,(.+)$/i.exec(dataUrl.trim());
  if (!match) throw new Error("invalid screenshot");
  const file = `${id}.png`;
  const full = path.join(feedbackImagesDir(), file);
  await fs.writeFile(full, Buffer.from(match[1], "base64"));
  return `images/${file}`;
}

export async function deleteScreenshot(screenshotPath: string) {
  if (!screenshotPath) return;
  const file = path.basename(screenshotPath);
  if (!/^FB-\d+\.png$/i.test(file)) return;
  try {
    await fs.unlink(path.join(feedbackImagesDir(), file));
  } catch {
    /* ignore */
  }
}

const SENSITIVE_KEYS =
  /password|passwd|pwd|token|api[_-]?key|secret|authorization|cookie|session/i;

/** Strip fields that look sensitive from stored element text / comments extras */
export function scrubSensitiveText(value: string, max = 500) {
  let text = String(value || "").replace(/\s+/g, " ").trim();
  if (SENSITIVE_KEYS.test(text)) {
    text = text.replace(
      /(password|token|api[_-]?key|secret)\s*[:=]\s*\S+/gi,
      "$1=[redacted]"
    );
  }
  if (text.length > max) text = text.slice(0, max) + "…";
  return text;
}

export function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-Feedback-Token",
    "Cache-Control": "no-store, max-age=0, must-revalidate",
  };
}
