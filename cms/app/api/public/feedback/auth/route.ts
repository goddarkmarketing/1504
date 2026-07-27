import { NextResponse } from "next/server";
import {
  assertFeedbackAccess,
  getFeedbackAccessSettings,
  issueFeedbackToken,
} from "@/lib/feedback-auth";
import { corsHeaders } from "@/lib/feedback";

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders() });
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const queryToken = url.searchParams.get("token");
  const settings = await getFeedbackAccessSettings();
  const headerToken = req.headers.get("x-feedback-token");

  const auth = await assertFeedbackAccess({
    tokenHeader: headerToken,
    queryToken,
  });

  return NextResponse.json(
    {
      enabled: settings.enabled,
      needsPassword: Boolean(settings.password) && !auth.ok,
      needsToken: Boolean(settings.accessToken) && !auth.ok,
      authorized: auth.ok,
    },
    { headers: corsHeaders() }
  );
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const auth = await assertFeedbackAccess({
    tokenHeader: req.headers.get("x-feedback-token"),
    queryToken: typeof body.token === "string" ? body.token : null,
    password: typeof body.password === "string" ? body.password : null,
  });

  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error, needsPassword: auth.needsPassword },
      { status: auth.status, headers: corsHeaders() }
    );
  }

  return NextResponse.json(
    { ok: true, token: issueFeedbackToken() },
    { headers: corsHeaders() }
  );
}
