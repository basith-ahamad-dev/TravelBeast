import { db } from "@/lib/db";
import { slugify } from "@/lib/utils";

export async function uniqueSlug(base: string, ignoreId?: string) {
  const root = slugify(base) || "item";
  let slug = root;
  for (let i = 2; i < 50; i++) {
    const found = await db.destination.findFirst({
      where: { slug, ...(ignoreId ? { id: { not: ignoreId } } : {}) },
      select: { id: true },
    });
    if (!found) return slug;
    slug = `${root}-${i}`;
  }
  return `${root}-${Date.now()}`;
}
