import { db } from "@/lib/db";
import { isBuiltIn, referencedNames } from "@/lib/storage";

/** Turso free plan allowance. Set STORAGE_LIMIT_GB if the plan changes. */
const LIMIT_BYTES = (Number(process.env.STORAGE_LIMIT_GB) || 5) * 1024 ** 3;
/** Uploads younger than this may belong to a form that has not been saved yet. */
const GRACE_MS = 24 * 60 * 60 * 1000;

async function unusedFiles() {
  const [files, used] = await Promise.all([
    db.mediaFile.findMany({ where: { createdAt: { lt: new Date(Date.now() - GRACE_MS) } }, select: { name: true, bytes: true } }),
    referencedNames(),
  ]);
  return files.filter((f) => !used.has(f.name) && !isBuiltIn(f.name));
}

/**
 * Space the database's data takes up; falls back to the photo total if the server refuses the PRAGMA.
 * Free pages (left by deleted rows) are not counted: SQLite reuses them before the file grows,
 * so counting the whole file would hide new uploads until that free space ran out.
 */
async function databaseBytes(fallback: number) {
  try {
    const pragma = async (name: string) =>
      Number((await db.$queryRawUnsafe<Record<string, unknown>[]>(`PRAGMA ${name}`))[0]?.[name]);
    const [count, free, size] = await Promise.all([pragma("page_count"), pragma("freelist_count"), pragma("page_size")]);
    const total = (count - (free || 0)) * size;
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
