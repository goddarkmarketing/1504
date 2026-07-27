import { NextResponse } from "next/server";
import { execSync } from "child_process";
import { writeFileSync } from "fs";
import { PrismaClient } from "@prisma/client";
import { z } from "zod";
import {
  buildDatabaseUrl,
  buildEnvFile,
  envPath,
  generateSecret,
  isInstalled,
  readInstallLock,
  writeInstallLock,
} from "@/lib/install";

export const runtime = "nodejs";
export const maxDuration = 180;

const schema = z.object({
  dbHost: z.string().min(1).default("localhost"),
  dbPort: z.string().optional().default("3306"),
  dbName: z.string().min(1),
  dbUser: z.string().min(1),
  dbPassword: z.string().min(1),
  siteUrl: z.string().url(),
  adminEmail: z.string().email(),
  adminPassword: z.string().min(6),
  adminName: z.string().optional(),
});

function parseMysqlUrl(databaseUrl: string) {
  const normalized = databaseUrl.replace(/^mysql:\/\//i, "http://");
  const url = new URL(normalized);
  const dbName = decodeURIComponent(url.pathname.replace(/^\//, "").split("?")[0] || "");
  const user = decodeURIComponent(url.username || "");
  const password = decodeURIComponent(url.password || "");
  const host = url.hostname || "localhost";
  const port = url.port || "3306";
  const auth = password
    ? `${encodeURIComponent(user)}:${encodeURIComponent(password)}@`
    : user
      ? `${encodeURIComponent(user)}@`
      : "";
  return {
    dbName,
    serverUrl: `mysql://${auth}${host}:${port}/mysql`,
  };
}

async function ensureDatabase(databaseUrl: string) {
  const { dbName, serverUrl } = parseMysqlUrl(databaseUrl);
  if (!/^[a-zA-Z0-9_]+$/.test(dbName)) {
    throw new Error("ชื่อฐานข้อมูลไม่ถูกต้อง");
  }
  const prisma = new PrismaClient({ datasources: { db: { url: serverUrl } } });
  try {
    await prisma.$executeRawUnsafe(
      `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
  } catch (e) {
    // On shared hosting CREATE may fail if DB already created in Plesk — ignore if connect works later
    const msg = e instanceof Error ? e.message : String(e);
    if (!/already exists|database exists/i.test(msg)) {
      // continue — Plesk usually pre-creates DB
      console.warn("[install] CREATE DATABASE skipped:", msg);
    }
  } finally {
    await prisma.$disconnect();
  }
}

function run(cmd: string, env: NodeJS.ProcessEnv) {
  execSync(cmd, {
    stdio: "pipe",
    env,
    cwd: process.cwd(),
    encoding: "utf8",
  });
}

export async function GET() {
  return NextResponse.json({
    installed: isInstalled(),
    lock: readInstallLock(),
  });
}

export async function POST(req: Request) {
  if (isInstalled()) {
    return NextResponse.json(
      { error: "ติดตั้งไปแล้ว — ถ้าต้องการติดตั้งใหม่ ให้ลบไฟล์ .installed ในโฟลเดอร์ cms" },
      { status: 403 }
    );
  }

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "ข้อมูลไม่ครบหรือไม่ถูกต้อง", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const input = parsed.data;
  let databaseUrl = "";
  try {
    databaseUrl = buildDatabaseUrl(input);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "DATABASE_URL ไม่ถูกต้อง" },
      { status: 400 }
    );
  }

  const secret = generateSecret();
  const envContent = buildEnvFile(input, databaseUrl, secret);

  try {
    writeFileSync(envPath(), envContent, "utf8");
  } catch (e) {
    return NextResponse.json(
      {
        error:
          "เขียนไฟล์ .env ไม่ได้ — ตรวจสิทธิ์โฟลเดอร์ cms บนโฮสต์ (ต้องเขียนไฟล์ได้)",
        detail: e instanceof Error ? e.message : String(e),
      },
      { status: 500 }
    );
  }

  const childEnv: NodeJS.ProcessEnv = {
    ...process.env,
    DATABASE_URL: databaseUrl,
    NEXTAUTH_URL: input.siteUrl.replace(/\/$/, ""),
    NEXTAUTH_SECRET: secret,
    ADMIN_EMAIL: input.adminEmail.trim().toLowerCase(),
    ADMIN_PASSWORD: input.adminPassword,
    ADMIN_NAME: input.adminName || "Admin",
    ADMIN_RESET_PASSWORD: "1",
  };

  // Apply to current process for any in-request usage
  Object.assign(process.env, childEnv);

  try {
    await ensureDatabase(databaseUrl);
  } catch (e) {
    console.warn("[install] ensureDatabase:", e);
  }

  try {
    run("npx prisma migrate deploy", childEnv);
    run("npx prisma generate", childEnv);
    run("npx tsx prisma/seed.ts", childEnv);
  } catch (e) {
    const detail =
      e && typeof e === "object" && "stderr" in e
        ? String((e as { stderr?: string }).stderr || "")
        : e instanceof Error
          ? e.message
          : String(e);
    return NextResponse.json(
      {
        error: "ติดตั้งฐานข้อมูลไม่สำเร็จ — ตรวจค่า DB Host/ชื่อฐานข้อมูล/User/Password ใน Plesk",
        detail: detail.slice(0, 4000),
      },
      { status: 500 }
    );
  }

  writeInstallLock({ siteUrl: input.siteUrl.replace(/\/$/, "") });

  return NextResponse.json({
    ok: true,
    message:
      "ติดตั้งสำเร็จ กรุณา Restart แอป Node.js ใน Plesk แล้วเข้าสู่ระบบที่ /login",
    loginUrl: `${input.siteUrl.replace(/\/$/, "")}/login`,
    adminEmail: input.adminEmail.trim().toLowerCase(),
  });
}
