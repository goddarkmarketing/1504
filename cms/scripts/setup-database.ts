/**
 * Hosting / first-time database setup
 * - Creates MySQL database if missing
 * - Runs prisma migrate deploy
 * - Seeds admin + baseline content (idempotent upserts)
 *
 * Usage:
 *   npm run db:setup
 *   # or on hosting after set DATABASE_URL:
 *   npm run db:setup && npm run build && npm start
 */
import "dotenv/config";
import { execSync } from "child_process";
import { PrismaClient } from "@prisma/client";

function requireEnv(name: string) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required env: ${name}`);
  }
  return value;
}

function parseMysqlUrl(databaseUrl: string) {
  const normalized = databaseUrl.replace(/^mysql:\/\//i, "http://");
  const url = new URL(normalized);
  const dbName = decodeURIComponent(url.pathname.replace(/^\//, "").split("?")[0] || "");
  if (!dbName) {
    throw new Error("DATABASE_URL must include a database name, e.g. .../kae_cms");
  }
  const user = decodeURIComponent(url.username || "");
  const password = decodeURIComponent(url.password || "");
  const host = url.hostname || "localhost";
  const port = url.port || "3306";
  const auth = password
    ? `${encodeURIComponent(user)}:${encodeURIComponent(password)}@`
    : user
      ? `${encodeURIComponent(user)}@`
      : "";
  const serverUrl = `mysql://${auth}${host}:${port}/mysql`;
  return { dbName, serverUrl };
}

async function ensureDatabaseExists(databaseUrl: string) {
  const { dbName, serverUrl } = parseMysqlUrl(databaseUrl);
  const prisma = new PrismaClient({ datasources: { db: { url: serverUrl } } });
  try {
    // Identifier only — validated as simple name
    if (!/^[a-zA-Z0-9_]+$/.test(dbName)) {
      throw new Error(
        `Database name "${dbName}" is invalid. Use letters, numbers, underscore only.`
      );
    }
    try {
      await prisma.$executeRawUnsafe(
        `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
      );
      console.log(`[setup] Database ready: ${dbName}`);
    } catch (e) {
      // On some shared hosting setups, the DB user does not have permission to access the `mysql` schema.
      // In that case we assume the database already exists (Plesk usually pre-creates it).
      const msg = e instanceof Error ? e.message : String(e);
      const lower = msg.toLowerCase();
      if (
        lower.includes("denied") ||
        lower.includes("access denied") ||
        lower.includes("permission")
      ) {
        console.warn(
          `[setup] Skip CREATE DATABASE (insufficient MySQL privileges). Assuming DB already exists: ${dbName}`
        );
      } else {
        throw e;
      }
    }
  } finally {
    await prisma.$disconnect();
  }
}

function run(cmd: string) {
  console.log(`[setup] $ ${cmd}`);
  execSync(cmd, { stdio: "inherit", env: process.env });
}

async function main() {
  const databaseUrl = requireEnv("DATABASE_URL");
  requireEnv("NEXTAUTH_SECRET");

  console.log("[setup] Ensuring MySQL database exists...");
  await ensureDatabaseExists(databaseUrl);

  console.log("[setup] Applying migrations...");
  run("npx prisma migrate deploy");

  console.log("[setup] Generating Prisma Client...");
  run("npx prisma generate");

  console.log("[setup] Seeding baseline data...");
  run("npx tsx prisma/seed.ts");

  console.log("[setup] Done. CMS database is ready for hosting.");
}

main().catch((err) => {
  console.error("[setup] Failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
