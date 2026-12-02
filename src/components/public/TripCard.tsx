import Link from "next/link";
import { ArrowRight, Compass, Mountain, Users } from "lucide-react";
import { SmartImage } from "@/components/ui/SmartImage";

const icons = [Compass, Mountain, Users];

/** The one listing card used across the site: photo, overlapping round icon, condensed title, underlined link. */
export function TripCard({ href, image, alt, title, meta, description, cta, index = 0, badge, children }: {
  href: string; image: string | null; alt: string; title: string; meta?: React.ReactNode; description?: string;
  cta: string; index?: number; badge?: string; children?: React.ReactNode;
}) {
  const Icon = icons[index % icons.length];
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-ocean/30 bg-white text-center">
      <Link href={href} className="relative block aspect-[422/246] overflow-hidden" tabIndex={-1} aria-hidden>
        <SmartImage src={image} alt={alt} sizes="(min-width:1024px) 430px, (min-width:768px) 50vw, 100vw" className="transition duration-700 group-hover:scale-105" />
        {badge && <span className="absolute left-3 top-3 rounded-full bg-gold px-3 py-1 text-xs font-bold uppercase text-deep">{badge}</span>}
      </Link>
      <span className="relative mx-auto -mt-11 grid h-[88px] w-[88px] place-items-center rounded-full border-2 border-ocean bg-white text-ocean">
        <Icon className="h-10 w-10" strokeWidth={1.6} aria-hidden />
      </span>
      <div className="flex flex-1 flex-col items-center px-6 pb-8 pt-4 sm:px-8">
        <h3 className="font-display text-[30px] font-extrabold uppercase leading-[1.02] text-ink">
          <Link href={href} className="hover:text-ocean">{title}</Link>
        </h3>
        {meta && <p className="mt-2 text-[13px] font-semibold text-ink">{meta}</p>}
        {description && <p className="mt-3 line-clamp-4 text-[14px] leading-6 text-slate-500">{description}</p>}
        <div className="mt-auto flex flex-col items-center gap-3 pt-6">
          {children}
          <Link href={href} className="inline-flex items-center gap-1.5 border-b border-sunset font-semibold text-sunset">
            {cta} <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </div>
    </article>
  );
}
