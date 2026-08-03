import { mkdir, writeFile, unlink, readFile, access } from "fs/promises";
import path from "path";
import { randomBytes } from "crypto";
import { constants } from "fs";

export const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export const ALLOWED_MIME: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

/** Public URL that works on Plesk when Document Root is `.next/static`. */
export function uploadPublicUrl(filename: string) {
  return `/api/uploads/${encodeURIComponent(filename)}`;
}

/** Normalize stored media URLs for display (legacy `/uploads/...` → API route). */
export function mediaPublicUrl(url: string | null | undefined) {
  if (!url) return "";
  if (url.startsWith("/uploads/")) {
    return `/api/uploads/${encodeURIComponent(path.basename(url))}`;
  }
  return url;
}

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
  return uploadPublicUrl(filename);
}

export function uploadFilenameFromUrl(url: string) {
  if (url.startsWith("/api/uploads/")) {
    return decodeURIComponent(url.slice("/api/uploads/".length).split("?")[0] || "");
  }
  if (url.startsWith("/uploads/")) {
    return path.basename(url);
  }
  return "";
}

export async function readUploadFile(filename: string) {
  const safe = path.basename(filename);
  if (!safe || safe.includes("..")) {
    throw new Error("invalid filename");
  }
  const fullPath = path.join(UPLOAD_DIR, safe);
  await access(fullPath, constants.R_OK);
  return readFile(fullPath);
}

export async function deleteUploadFile(url: string) {
  const filename = uploadFilenameFromUrl(url);
  if (!filename || filename.includes("..")) return;
  try {
    await unlink(path.join(UPLOAD_DIR, filename));
  } catch {
    // ignore missing file
  }
}
