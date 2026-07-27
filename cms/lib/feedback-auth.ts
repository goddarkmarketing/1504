import { createHmac, timingSafeEqual } from "crypto";
import { prisma } from "@/lib/prisma";

const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

function feedbackSecret() {
  return (
    process.env.FEEDBACK_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    "kae-feedback-dev-secret"
  );
}

function asString(value: unknown) {
  if (typeof value === "string") return value;
  if (value == null) return "";
  return String(value);
}

export async function getFeedbackAccessSettings() {
  const rows = await prisma.siteSetting.findMany({
    where: {
      key: {
        in: ["feedback_enabled", "feedback_password", "feedback_access_token"],
      },
    },
  });
  const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  const enabledRaw = map.feedback_enabled;
  const enabled =
    enabledRaw === true ||
    enabledRaw === "true" ||
    enabledRaw === 1 ||
    enabledRaw === "1" ||
    enabledRaw == null; // default on for review workflow

  return {
    enabled: Boolean(enabled),
    password: asString(map.feedback_password).trim(),
    accessToken: asString(map.feedback_access_token).trim(),
  };
}

export function signFeedbackToken(payload: { exp: number }) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = createHmac("sha256", feedbackSecret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function verifyFeedbackToken(token: string | null | undefined) {
  if (!token || !token.includes(".")) return false;
  const [body, sig] = token.split(".");
  if (!body || !sig) return false;
  const expected = createHmac("sha256", feedbackSecret())
    .update(body)
    .digest("base64url");
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  } catch {
    return false;
  }
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as {
      exp?: number;
    };
    if (!payload.exp || Date.now() > payload.exp) return false;
    return true;
  } catch {
    return false;
  }
}

export function issueFeedbackToken() {
  return signFeedbackToken({ exp: Date.now() + TOKEN_TTL_MS });
}

export async function assertFeedbackAccess(opts: {
  tokenHeader?: string | null;
  queryToken?: string | null;
  password?: string | null;
}) {
  const settings = await getFeedbackAccessSettings();
  if (!settings.enabled) {
    return { ok: false as const, error: "โหมดแจ้งแก้ไขถูกปิดอยู่", status: 403 };
  }

  if (verifyFeedbackToken(opts.tokenHeader || "")) {
    return { ok: true as const, settings };
  }

  // Static review link token
  if (
    settings.accessToken &&
    opts.queryToken &&
    settings.accessToken === opts.queryToken
  ) {
    return { ok: true as const, settings, issueToken: true };
  }

  // Password unlock
  if (settings.password && opts.password && settings.password === opts.password) {
    return { ok: true as const, settings, issueToken: true };
  }

  // No password configured + no access token → allow preview with any feedback=1
  // but only when neither gate is set (local/dev convenience)
  if (!settings.password && !settings.accessToken) {
    return { ok: true as const, settings, issueToken: true };
  }

  return {
    ok: false as const,
    error: "ต้องใส่รหัสผ่านหรือใช้ลิงก์ตรวจงานที่ถูกต้อง",
    status: 401,
    needsPassword: Boolean(settings.password),
  };
}
