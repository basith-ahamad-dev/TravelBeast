import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/admin/PageHeader";
import { TourForm } from "@/components/admin/TourForm";
import { pricingConfig, tourInclude } from "@/server/tours";
import { tourFormOptions } from "../../data";

export default async function EditTourPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = await db.tourPackage.findUnique({ where: { id }, include: tourInclude });
  if (!t) notFound();
  const config = pricingConfig(t);
  const { slug: _s, createdAt: _c, updatedAt: _u, category: _cat, stops, pricing: _p, days, inclusions, exclusions, images, ...rest } = t;
  return (
    <>
      <PageHeader title="Edit package" subtitle={t.title} />
      <TourForm
        {...await tourFormOptions()}
        initial={{
          ...rest,
          coverAlt: t.coverAlt ?? "",
          accommodationOptions: config.accommodationOptions,
          roomOptions: config.roomOptions,
          extras: config.extras,
          pricing: config.tiers,
          destinationIds: stops.map((s) => s.destinationId),
          days: days.map((d) => ({ title: d.title, destination: d.destination, activities: d.activities, distance: d.distance, travelTime: d.travelTime, overnight: d.overnight, meals: d.meals, imageUrl: d.imageUrl })),
          inclusions: inclusions.map((i) => i.text),
          exclusions: exclusions.map((i) => i.text),
          images: images.map((i) => ({ url: i.url, alt: i.alt })),
        }}
      />
    </>
  );
}
