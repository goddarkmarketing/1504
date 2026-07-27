import { NextResponse } from "next/server";
import { z } from "zod";
import { assertFeedbackAccess, issueFeedbackToken } from "@/lib/feedback-auth";
import {
  corsHeaders,
  nextFeedbackId,
  readFeedbackList,
  saveScreenshotPng,
  scrubSensitiveText,
  writeFeedbackList,
  type FeedbackItem,
} from "@/lib/feedback";

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders() });
}

const createSchema = z.object({
  page: z.string().optional().default(""),
  url: z.string().optional().default(""),
  route: z.string().optional().default(""),
  section: z.string().optional().default(""),
  feedbackId: z.string().optional().default(""),
  selector: z.string().optional().default(""),
  elementTag: z.string().optional().default(""),
  elementText: z.string().optional().default(""),
  componentName: z.string().optional().default(""),
  comment: z.string().min(1, "กรุณากรอกรายละเอียด"),
  category: z.string().min(1),
  priority: z.string().min(1),
  clientName: z.string().optional().default(""),
  screenshot: z.string().optional().default(""),
  boundingRect: z
    .object({
      x: z.number(),
      y: z.number(),
      width: z.number(),
      height: z.number(),
      top: z.number(),
      left: z.number(),
    })
    .optional(),
  viewport: z
    .object({ width: z.number(), height: z.number() })
    .optional(),
  scrollPosition: z
    .object({ x: z.number(), y: z.number() })
    .optional(),
  accessToken: z.string().optional(),
  password: z.string().optional(),
});

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "ข้อมูลไม่ถูกต้อง", details: parsed.error.flatten() },
      { status: 400, headers: corsHeaders() }
    );
  }

  const auth = await assertFeedbackAccess({
    tokenHeader: req.headers.get("x-feedback-token"),
    queryToken: parsed.data.accessToken || null,
    password: parsed.data.password || null,
  });

  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error, needsPassword: auth.needsPassword },
      { status: auth.status, headers: corsHeaders() }
    );
  }

  const items = await readFeedbackList();
  const id = nextFeedbackId(items);
  let screenshotPath = "";

  if (parsed.data.screenshot) {
    try {
      screenshotPath = await saveScreenshotPng(id, parsed.data.screenshot);
    } catch {
      return NextResponse.json(
        { error: "บันทึกภาพหน้าจอไม่สำเร็จ" },
        { status: 400, headers: corsHeaders() }
      );
    }
  }

  const now = new Date().toISOString();
  const item: FeedbackItem = {
    id,
    page: scrubSensitiveText(parsed.data.page, 200),
    url: scrubSensitiveText(parsed.data.url, 500),
    route: scrubSensitiveText(parsed.data.route, 300),
    section: scrubSensitiveText(parsed.data.section || parsed.data.feedbackId, 200),
    feedbackId: scrubSensitiveText(parsed.data.feedbackId, 120),
    selector: scrubSensitiveText(parsed.data.selector, 400),
    elementTag: scrubSensitiveText(parsed.data.elementTag, 40),
    elementText: scrubSensitiveText(parsed.data.elementText, 400),
    componentName: scrubSensitiveText(parsed.data.componentName, 120),
    comment: scrubSensitiveText(parsed.data.comment, 2000),
    category: parsed.data.category,
    priority: parsed.data.priority,
    clientName: scrubSensitiveText(parsed.data.clientName, 120),
    status: "pending",
    screenshot: screenshotPath,
    boundingRect: parsed.data.boundingRect || {
      x: 0,
      y: 0,
      width: 0,
      height: 0,
      top: 0,
      left: 0,
    },
    viewport: parsed.data.viewport || { width: 0, height: 0 },
    scrollPosition: parsed.data.scrollPosition || { x: 0, y: 0 },
    createdAt: now,
    updatedAt: now,
  };

  items.unshift(item);
  await writeFeedbackList(items);

  return NextResponse.json(
    {
      item,
      token: auth.issueToken ? issueFeedbackToken() : undefined,
    },
    { headers: corsHeaders() }
  );
}
