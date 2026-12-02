import Link from "next/link";
import { CalendarDays, MapPin, Star } from "lucide-react";
import { SmartImage } from "@/components/ui/SmartImage";
import { formatDuration, formatPrice } from "@/lib/utils";
import type { PackageCardData } from "@/lib/queries";

/** Listing card: photo with badge, trip facts, price and the blue / yellow button pair (same as TourCard). */
export function PackageCard({ pkg, rating }: { pkg: PackageCardData; index?: number; rating?: { avg: number; count: number } }) {
  const href = `/packages/${pkg.slug}`;
  return (
    <article className="card group flex h-full flex-col overflow-hidden hover:-translate-y-1 hover:shadow-lift">
      <Link href={href} className="relative block aspect-[4/3] overflow-hidden" tabIndex={-1} aria-hidden>
        <SmartImage src={pkg.coverUrl} alt={pkg.title} sizes="(min-width:1024px) 380px, (min-width:768px) 50vw, 100vw" className="transition duration-700 group-hover:scale-105" />
        {pkg.featured && <span className="badge absolute left-3 top-3 bg-white text-deep shadow">Featured</span>}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-xl leading-snug"><Link href={href} className="hover:text-ocean">{pkg.title}</Link></h3>
        <p className="mt-2 line-clamp-3 text-sm text-slate-600">{pkg.shortDescription}</p>
        <ul className="mt-3 space-y-1.5 text-sm">
          <li className="flex gap-2"><CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-ocean" aria-hidden />{formatDuration(pkg.durationDays, pkg.durationNights)}</li>
          <li className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sunset" aria-hidden />{pkg.destination.name}</li>
          {rating && rating.count > 0 && (
            <li className="flex gap-2"><Star className="mt-0.5 h-4 w-4 shrink-0 fill-sunset text-sunset" aria-hidden />{rating.avg.toFixed(1)}/5 ({rating.count})</li>
          )}
        </ul>
        <div className="mt-auto pt-4">
          <p className="border-t border-slate-100 pt-3">
            <span className="text-xs text-slate-500">From </span>
            <span className="font-heading text-2xl font-bold text-deep">{formatPrice(pkg.price, pkg.currency)}</span>
            <span className="text-xs text-slate-500"> per person</span>
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href={href} className="btn-blue btn-sm flex-1">View Package Details</Link>
            <Link href={`${href}#inquire`} className="btn-primary btn-sm">Enquire Now</Link>
          </div>
        </div>
      </div>
    </article>
  );
}
