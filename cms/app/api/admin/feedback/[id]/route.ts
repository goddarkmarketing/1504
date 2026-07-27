import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiSession } from "@/lib/api-auth";
import {
  deleteScreenshot,
  readFeedbackList,
  writeFeedbackList,
  type FeedbackStatus,
} from "@/lib/feedback";

const patchSchema = z.object({
  status: z.enum(["pending", "in-progress", "completed", "rejected"]),
});

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Params) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;

  const { id } = await params;
  const parsed = patchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "สถานะไม่ถูกต้อง" }, { status: 400 });
  }

  const items = await readFeedbackList();
  const idx = items.findIndex((i) => i.id === id);
  if (idx < 0) {
    return NextResponse.json({ error: "ไม่พบรายการ" }, { status: 404 });
  }

  items[idx] = {
    ...items[idx],
    status: parsed.data.status as FeedbackStatus,
    updatedAt: new Date().toISOString(),
  };
  await writeFeedbackList(items);
  return NextResponse.json(items[idx]);
}

export async function DELETE(_req: Request, { params }: Params) {
  const auth = await requireApiSession();
  if ("error" in auth) return auth.error;

  const { id } = await params;
  const items = await readFeedbackList();
  const item = items.find((i) => i.id === id);
  if (!item) {
    return NextResponse.json({ error: "ไม่พบรายการ" }, { status: 404 });
  }

  await deleteScreenshot(item.screenshot);
  const next = items.filter((i) => i.id !== id);
  await writeFeedbackList(next);
  return NextResponse.json({ ok: true });
}
