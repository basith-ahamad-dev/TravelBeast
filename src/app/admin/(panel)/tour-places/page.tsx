import { db } from "@/lib/db";
import { PageHeader } from "@/components/admin/PageHeader";
import { TourPlacesManager } from "@/components/admin/TourPlacesManager";
import { toList } from "@/lib/utils";

export default async function AdminTourPlacesPage() {
  const rows = await db.tourDestination.findMany({ orderBy: { name: "asc" } });
  return (
    <>
      <PageHeader title="Tour destinations" subtitle="Places shown on tour pages and maps." />
      <TourPlacesManager
        rows={rows.map((r) => ({
          id: r.id, name: r.name, intro: r.intro, location: r.location, lat: r.lat, lng: r.lng,
          imageUrl: r.imageUrl, imageAlt: r.imageAlt ?? "", attractions: toList(r.attractions), activities: toList(r.activities),
          history: r.history, bestTime: r.bestTime, tips: r.tips,
        }))}
      />
    </>
  );
}
