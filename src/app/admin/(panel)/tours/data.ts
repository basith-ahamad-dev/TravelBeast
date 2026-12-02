import { db } from "@/lib/db";

export async function tourFormOptions() {
  const [categories, places] = await Promise.all([
    db.tourCategory.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    db.tourDestination.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  return { categories, places };
}
