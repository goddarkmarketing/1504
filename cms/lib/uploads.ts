import { mkdir, writeFile, unlink } from "fs/promises";
import path from "path";
import { randomBytes } from "crypto";

export const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export const ALLOWED_MIME: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

export function extensionForMime(mime: string) {
  return ALLOWED_MIME[mime] || null;
}

export async function ensureUploadDir() {
  await mkdir(UPLOAD_DIR, { recursive: true });
}

export function makeUploadFilename(ext: string) {
  const stamp = Date.now().toString(36);
  const rand = randomBytes(6).toString("hex");
  return `${stamp}-${rand}${ext}`;
}

export async function saveUploadFile(filename: string, data: Buffer) {
  await ensureUploadDir();
  const fullPath = path.join(UPLOAD_DIR, filename);
  await writeFile(fullPath, data);
  return `/uploads/${filename}`;
}

export async function deleteUploadFile(url: string) {
  if (!url.startsWith("/uploads/")) return;
  const filename = path.basename(url);
  if (!filename || filename.includes("..")) return;
  try {
    await unlink(path.join(UPLOAD_DIR, filename));
  } catch {
    // ignore missing file
  }
}
