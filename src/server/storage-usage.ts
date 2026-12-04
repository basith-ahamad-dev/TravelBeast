import { db } from "@/lib/db";

/** Turso free plan allowance. Set STORAGE_LIMIT_GB if the plan changes. */
const LIMIT_BYTES = (Number(process.env.STORAGE_LIMIT_GB) || 5) * 1024 ** 3;
/** Uploads younger than this may belong to a form that has not been saved yet. */
const GRACE_MS = 24 * 60 * 60 * 1000;

/** Every /media/ file name that some record still points to. */
async function referencedNames() {
  const rows = await Promise.all([
    db.destination.findMany({ select: { coverUrl: true } }),
    db.package.findMany({ select: { coverUrl: true } }),
    db.packageImage.findMany({ select: { url: true } }),
    db.review.findMany({ select: { avatarUrl: true } }),
    db.reviewImage.findMany({ select: { url: true } }),
    db.galleryImage.findMany({ select: { url: true } }),
    db.websiteSettings.findMany({ select: { logoUrl: true, heroImageUrl: true, sitePhotos: true } }),
    db.tourDestination.findMany({ select: { imageUrl: true } }),
    db.tourPackage.findMany({ select: { coverUrl: true } }),
    db.tourItineraryDay.findMany({ select: { imageUrl: true } }),
    db.tourImage.findMany({ select: { url: true } }),
  ]);
  return new Set([...JSON.stringify(rows).matchAll(/\/media\/([A-Za-z0-9-]+\.(?:jpg|png|webp))/g)].map((m) => m[1]));
}

async function unusedFiles() {
  const [files, used] = await Promise.all([
    db.mediaFile.findMany({ where: { createdAt: { lt: new Date(Date.now() - GRACE_MS) } }, select: { name: true, bytes: true } }),
    referencedNames(),
  ]);
  return files.filter((f) => !used.has(f.name));
}

/** Size of the whole database file; falls back to the photo total if the server refuses the PRAGMA. */
async function databaseBytes(fallback: number) {
  try {
    const [count] = await db.$queryRawUnsafe<Record<string, unknown>[]>("PRAGMA page_count");
    const [size] = await db.$queryRawUnsafe<Record<string, unknown>[]>("PRAGMA page_size");
    const total = Number(count.page_count) * Number(size.page_size);
    if (total > 0) return { total, exact: true };
  } catch (e) {
    console.error("Could not read the database size", e);
  }
  return { total: fallback, exact: false };
}

export async function storageUsage() {
  const photos = await db.mediaFile.aggregate({ _sum: { bytes: true }, _count: true });
  const photoBytes = photos._sum.bytes ?? 0;
  const { total, exact } = await databaseBytes(photoBytes);
  return {
    limit: LIMIT_BYTES,
    total,
    exact,
    photoBytes,
    photoCount: photos._count,
    percent: Math.min(100, (total / LIMIT_BYTES) * 100),
  };
}

export async function storageDetails() {
  const [usage, largest, unused] = await Promise.all([
    storageUsage(),
    db.mediaFile.findMany({ orderBy: { bytes: "desc" }, take: 8, select: { name: true, bytes: true, createdAt: true } }),
    unusedFiles(),
  ]);
  return { ...usage, largest, unusedCount: unused.length, unusedBytes: unused.reduce((n, f) => n + f.bytes, 0) };
}

export async function deleteUnusedFiles() {
  const names = (await unusedFiles()).map((f) => f.name);
  const { count } = await db.mediaFile.deleteMany({ where: { name: { in: names } } });
  return count;
}
