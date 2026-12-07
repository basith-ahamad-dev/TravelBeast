import type { Metadata } from "next";
import { PageBanner } from "@/components/public/PageBanner";
import { PlacesExplorer } from "@/components/public/PlacesExplorer";
import { placeBySlug } from "@/data/places";
import { getSettings, listDestinations } from "@/lib/queries";
import { sitePhoto } from "@/data/site-photos";

export const metadata: Metadata = { title: "Destinations" };

export default async function DestinationsPage({ searchParams }: { searchParams: Promise<{ theme?: string }> }) {
  const { theme } = await searchParams;
  const [destinations, settings] = await Promise.all([listDestinations(), getSettings()]);
  return (
    <>
      <PageBanner script="Explore the experience" title="Destinations" subtitle="Explore the places we love, and the packages that take you there." image={sitePhoto(settings, "bannerDestinations")} />
      <section className="section">
        <div className="container-page">
          {destinations.length === 0 ? (
            <p className="rounded-2xl bg-mist p-12 text-center text-slate-600">Destinations are coming soon.</p>
          ) : (
            <PlacesExplorer
              key={theme ?? ""}
              initialTheme={theme}
              places={destinations.map((d) => ({
                slug: d.slug,
                name: d.name,
                province: d.country,
                km: d.distanceKm ?? placeBySlug.get(d.slug)?.km ?? null,
                themes: placeBySlug.get(d.slug)?.themes ?? [],
                text: d.shortDescription,
                image: d.coverUrl,
              }))}
            />
          )}
        </div>
      </section>
    </>
  );
}
