import Image from "next/image";
import { Star } from "lucide-react";
import { ReviewBadges } from "@/components/public/ReviewBadges";

type R = {
  customerName: string;
  location: string | null;
  rating: number;
  text: string;
  avatarUrl: string | null;
  images: { url: string }[];
  source: string;
  sourceUrl: string | null;
  verified: boolean;
};

/** Flat bordered review card, matching the listing cards. */
export function ReviewCard({ r }: { r: R }) {
  return (
    <figure className="flex h-full flex-col rounded-2xl border border-ocean/30 bg-white">
      <div className="flex-1 px-6 pb-6 pt-6">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-0.5" role="img" aria-label={`${r.rating} out of 5 stars`}>
            {[1, 2, 3, 4, 5].map((i) => (
              <Star key={i} className={`h-4 w-4 ${i <= r.rating ? "fill-sunset text-sunset" : "fill-slate-200 text-slate-200"}`} aria-hidden />
            ))}
          </div>
          <span className="text-[15px] font-semibold text-ink">{r.rating.toFixed(1)}/5</span>
          <span className="ml-auto"><ReviewBadges source={r.source} sourceUrl={r.sourceUrl} verified={r.verified} /></span>
        </div>
        <blockquote className="mt-4 text-[17px] leading-7 text-ink">{r.text}</blockquote>
        {r.images.length > 0 && (
          <div className="mt-4 grid grid-cols-3 gap-2">
            {r.images.slice(0, 3).map((img) => (
              <div key={img.url} className="relative aspect-square overflow-hidden rounded-xl">
                <Image src={img.url} alt={`Photo from ${r.customerName}'s trip`} fill sizes="120px" className="object-cover" />
              </div>
            ))}
          </div>
        )}
      </div>

      <figcaption className="mx-6 flex items-center gap-4 border-t border-slate-200 py-5">
        {r.avatarUrl ? (
          <Image src={r.avatarUrl} alt="" width={56} height={56} className="h-14 w-14 rounded-full object-cover" />
        ) : (
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-deep font-heading text-xl font-semibold text-white">
            {r.customerName.charAt(0).toUpperCase()}
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate font-display text-[22px] font-bold leading-tight text-ink">{r.customerName}</p>
          {r.location && <p className="mt-0.5 text-[14px] text-slate-500">{r.location}</p>}
        </div>
      </figcaption>
    </figure>
  );
}
