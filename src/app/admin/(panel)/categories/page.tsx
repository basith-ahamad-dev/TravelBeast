import { db } from "@/lib/db";
import { PageHeader } from "@/components/admin/PageHeader";
import { CategoriesManager } from "@/components/admin/CategoriesManager";

export default async function AdminCategoriesPage() {
  const cats = await db.tourCategory.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { tours: true } } } });
  return (
    <>
      <PageHeader title="Package categories" subtitle="Categories shown as filters on the packages page and in the package form." />
      <CategoriesManager rows={cats.map((c) => ({ id: c.id, name: c.name, count: c._count.tours }))} />
    </>
  );
}
