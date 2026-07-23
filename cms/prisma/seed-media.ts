import { mkdir, readdir, stat } from "fs/promises";
import path from "path";
import { PrismaClient, MediaType } from "@prisma/client";

const ASSETS_DIR = path.resolve(process.cwd(), "..", "assets", "images");
const UPLOAD_DIR = path.resolve(process.cwd(), "public", "uploads");

const MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

/** Prefer these site images (skip huge unused files). */
const PRIORITY = [
  "logo.jpg",
  "logo-fin.png",
  "logo-srikrung.png",
  "agent-avatar.png",
  "agent-profile.png",
  "hero-family.png",
  "plan-life.png",
  "plan-health.png",
  "plan-ci.png",
  "plan-saving.png",
  "article-gym.png",
  "article-elderly-care.png",
  "article-rehab.png",
  "article-jogging.png",
  "article-car.png",
  "article-retire.png",
  "online-buy-bg.png",
  "career-pinned-banner.png",
  "hero-services.png",
  "hero-articles.png",
  "hero-contact.png",
  "hero-reviews.png",
  "hero-family1.png",
  "hero-bg.png",
];

const SKIP = new Set(["4546546.png"]);

export type MediaMap = Record<string, { id: string; url: string }>;

/**
 * Register frontend assets in Media library without duplicating disk.
 * URLs point at /api/site-assets/:name (served from ../assets/images).
 */
export async function seedMedia(
  prisma: PrismaClient,
  adminId: string
): Promise<MediaMap> {
  await mkdir(UPLOAD_DIR, { recursive: true });

  let files: string[] = [];
  try {
    files = (await readdir(ASSETS_DIR)).filter((f) => MIME[path.extname(f).toLowerCase()]);
  } catch {
    console.warn("seed-media: assets/images not found at", ASSETS_DIR);
    return {};
  }

  const ordered = [
    ...PRIORITY.filter((f) => files.includes(f)),
    ...files.filter((f) => !PRIORITY.includes(f) && !SKIP.has(f)),
  ];

  const map: MediaMap = {};

  for (const originalName of ordered) {
    if (SKIP.has(originalName)) continue;
    const ext = path.extname(originalName).toLowerCase();
    const mime = MIME[ext];
    if (!mime) continue;

    const filename = `site-${originalName}`;
    // Served by cms/app/api/site-assets/[name]/route.ts — no file copy needed
    const url = `/api/site-assets/${encodeURIComponent(originalName)}`;
    const src = path.join(ASSETS_DIR, originalName);

    let info;
    try {
      info = await stat(src);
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
            size: info.size,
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
            size: info.size,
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
