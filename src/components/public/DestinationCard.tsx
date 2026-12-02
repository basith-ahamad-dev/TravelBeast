import { TripCard } from "@/components/public/TripCard";

export function DestinationCard({ d, index }: {
  d: { name: string; slug: string; country: string | null; shortDescription: string; coverUrl: string | null; _count?: { packages: number } };
  index?: number;
}) {
  return (
    <TripCard href={`/destinations/${d.slug}`} image={d.coverUrl} alt={d.name} index={index} title={d.name} meta={d.country} description={d.shortDescription} cta="Explore Destination" />
  );
}
