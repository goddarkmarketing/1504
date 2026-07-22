import { readdir, stat } from "fs/promises";
import path from "path";
import { PrismaClient, MediaType } from "@prisma/client";

const ASSETS_DIR = path.resolve(process.cwd(), "..", "assets", "images");

const MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

const SKIP = new Set(["4546546.png"]);

export type MediaMap = Record<string, { id: string; url: string }>;

/**
 * Register frontend assets/images in Media library without copying files.
 * URLs point at /api/site-assets/:name (served from ../assets/images).
 */
export async function seedMedia(
  prisma: PrismaClient,
  adminId: string
): Promise<MediaMap> {
  let files: string[] = [];
  try {
    files = (await readdir(ASSETS_DIR)).filter((f) => {
      if (SKIP.has(f)) return false;
      return !!MIME[path.extname(f).toLowerCase()];
    });
  } catch {
    console.warn("seed-media: assets/images not found at", ASSETS_DIR);
    return {};
  }

  const map: MediaMap = {};

  for (const originalName of files) {
    const ext = path.extname(originalName).toLowerCase();
    const mime = MIME[ext];
    if (!mime) continue;

    const filename = `site-${originalName}`;
    const url = `/api/site-assets/${encodeURIComponent(originalName)}`;
    let size = 0;
    try {
      size = (await stat(path.join(ASSETS_DIR, originalName))).size;
    } catch {
      continue;
    }

    const existing = await prisma.media.findFirst({
      where: { OR: [{ filename }, { originalName }] },
    });

    const row = existing
      ? await prisma.media.update({
          where: { id: existing.id },
          data: {
            filename,
            originalName,
            mimeType: mime,
            size,
            url,
            type: MediaType.IMAGE,
            alt: originalName.replace(/\.[^.]+$/, "").replace(/[-_]/g, " "),
          },
        })
      : await prisma.media.create({
          data: {
            filename,
            originalName,
            mimeType: mime,
            size,
            url,
            type: MediaType.IMAGE,
            alt: originalName.replace(/\.[^.]+$/, "").replace(/[-_]/g, " "),
            createdById: adminId,
          },
        });

    map[originalName] = { id: row.id, url: row.url };
  }

  console.log(`  Media registered: ${Object.keys(map).length} (via /api/site-assets)`);
  return map;
}

async function runStandalone() {
  const prisma = new PrismaClient();
  try {
    const admin = await prisma.user.findFirst({ where: { role: "ADMIN" } });
    if (!admin) throw new Error("No admin user — run full seed first");
    await seedMedia(prisma, admin.id);
    console.log("seed-media OK");
  } finally {
    await prisma.$disconnect();
  }
}

const isDirect =
  typeof require !== "undefined" &&
  typeof module !== "undefined" &&
  require.main === module;

if (isDirect) {
  runStandalone().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
