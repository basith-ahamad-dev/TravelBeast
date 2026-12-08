import { db } from "@/lib/db";
import { placeBySlug } from "@/data/places";
import { toList } from "@/lib/utils";
import { PageHeader } from "@/components/admin/PageHeader";
import { AdminPagination, ADMIN_PAGE_SIZE, pageNum } from "@/components/admin/AdminPagination";
import { DestinationsManager } from "@/components/admin/DestinationsManager";

export default async function AdminDestinationsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = pageNum((await searchParams).page);
  const [rows, total, stops] = await Promise.all([
    db.destination.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      skip: (page - 1) * ADMIN_PAGE_SIZE,
      take: ADMIN_PAGE_SIZE,
      include: { _count: { select: { packages: true } } },
    }),
    db.destination.count(),
    db.tourStop.findMany({ where: { tour: { published: true } }, select: { destination: { select: { slug: true } } } }),
  ]);
  // packages are tours; count the published ones that stop at each place (matched by slug)
  const tourCount = new Map<string, number>();
  for (const st of stops) tourCount.set(st.destination.slug, (tourCount.get(st.destination.slug) ?? 0) + 1);
  return (
    <>
      <PageHeader title="Destinations" subtitle="Places your packages travel to." />
      <DestinationsManager
        rows={rows.map((d) => ({
          id: d.id, name: d.name, country: d.country, distanceKm: d.distanceKm ?? placeBySlug.get(d.slug)?.km ?? null, shortDescription: d.shortDescription, description: d.description,
          location: d.location, history: d.history, bestTime: d.bestTime, tips: d.tips, attractions: toList(d.attractions), activities: toList(d.activities),
          coverUrl: d.coverUrl, coverPublicId: d.coverPublicId, published: d.published, featured: d.featured, packageCount: d._count.packages + (tourCount.get(d.slug) ?? 0),
        }))}
      />
      <AdminPagination page={page} pages={Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE))} total={total} basePath="/admin/destinations" />
    </>
  );
}
