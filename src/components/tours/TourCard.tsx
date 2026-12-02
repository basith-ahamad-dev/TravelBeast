import Link from "next/link";
import { CalendarDays, MapPin, Users } from "lucide-react";
import { SmartImage } from "@/components/ui/SmartImage";
import { formatDuration } from "@/lib/utils";
import { lowestTier, usd, type Tier } from "@/lib/tour-pricing";

export type TourCardData = {
  slug: string; title: string; shortDescription: string; days: number; nights: number;
  category: { slug: string; name: string }; places: string[]; from: number | null; fromGroup: number | null;
  min: number; max: number; cover: string | null; coverAlt: string; popularity: number;
};

export function toCard(t: {
  slug: string; title: string; shortDescription: string; durationDays: number; durationNights: number;
  category: { slug: string; name: string }; stops: { destination: { name: string } }[]; pricing: Tier[];
  minTravellers: number; maxTravellers: number; coverUrl: string | null; coverAlt: string | null;
  popularity: number; _count?: { enquiries: number };
}): TourCardData {
  const low = lowestTier(t.pricing);
  return {
    slug: t.slug, title: t.title, shortDescription: t.shortDescription, days: t.durationDays, nights: t.durationNights,
    category: { slug: t.category.slug, name: t.category.name },
    places: t.stops.map((s) => s.destination.name),
    from: low?.pricePerPerson ?? null, fromGroup: low?.travellers ?? null,
    min: t.minTravellers, max: t.maxTravellers, cover: t.coverUrl, coverAlt: t.coverAlt || t.title,
    // the admin's ranking first, then number of enquiries
    popularity: t.popularity * 1000 + (t._count?.enquiries ?? 0),
  };
}

/** Same card as PackageCard: photo with badge, trip facts, price and the blue / yellow button pair. */
export function TourCard({ t }: { t: TourCardData; index?: number }) {
  const href = `/sri-lanka-tour-packages/${t.slug}`;
  return (
    <article className="card group flex h-full flex-col overflow-hidden hover:-translate-y-1 hover:shadow-lift">
      <Link href={href} className="relative block aspect-[4/3] overflow-hidden" tabIndex={-1} aria-hidden>
        <SmartImage src={t.cover} alt={t.coverAlt} sizes="(min-width:1024px) 380px, (min-width:768px) 50vw, 100vw" className="transition duration-700 group-hover:scale-105" />
        <span className="badge absolute left-3 top-3 bg-white text-deep shadow">{t.category.name}</span>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 text-xl leading-snug"><Link href={href} className="hover:text-ocean">{t.title}</Link></h3>
        <p className="mt-2 line-clamp-2 min-h-[2lh] text-sm text-slate-600">{t.shortDescription}</p>
        <ul className="mt-3 space-y-1.5 text-sm">
          <li className="flex gap-2"><CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-ocean" aria-hidden />{formatDuration(t.days, t.nights)}</li>
          <li className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sunset" aria-hidden />{t.places.join(" · ")}</li>
          <li className="flex gap-2"><Users className="mt-0.5 h-4 w-4 shrink-0 text-ocean" aria-hidden />{t.min}–{t.max} travellers</li>
        </ul>
        <div className="mt-auto pt-4">
          <p className="border-t border-slate-100 pt-3">
            {t.from ? (
              <>
                <span className="text-xs text-slate-500">From </span>
                <span className="font-heading text-2xl font-bold text-deep">{usd(t.from)}</span>
                <span className="text-xs text-slate-500"> per person, group of {t.fromGroup}</span>
              </>
            ) : (
              <span className="font-semibold text-deep">Price on request</span>
            )}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href={href} className="btn-blue btn-sm flex-1">View Package Details</Link>
            <Link href={`${href}#enquire`} className="btn-primary btn-sm">Enquire Now</Link>
          </div>
        </div>
      </div>
    </article>
  );
}
