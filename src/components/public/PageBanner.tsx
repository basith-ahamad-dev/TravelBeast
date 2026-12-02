import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SmartImage } from "@/components/ui/SmartImage";
import { Watermark } from "@/components/ui/DisplayHeading";
import { TravelRouteDivider } from "@/components/public/TravelRouteDivider";

/** The one hero used by every inner page, styled after the home hero. */
export function PageBanner({ title, subtitle, image, script = "TravelBeast Tourism", crumbs, children }: {
  title: string; subtitle?: string; image?: string | null; script?: string;
  /** parent pages for the breadcrumb: [label, href] */
  crumbs?: [string, string][];
  children?: React.ReactNode;
}) {
  return (
    <section className="relative isolate flex min-h-[420px] items-center overflow-hidden bg-deep sm:min-h-[480px]">
      {image && <SmartImage src={image} alt="" sizes="100vw" priority />}
      <div className="absolute inset-0 bg-gradient-to-b from-deep/85 via-deep/55 to-deep/70" />
      <Watermark text="Adventures" className="top-4 text-white/[0.08]" />
      <div className="container-page relative pb-24 pt-14 text-center sm:pb-28 text-white">
        <p className="font-script text-[36px] leading-none text-gold sm:text-[50px]">{script}</p>
        <h1 className="mx-auto mt-1 max-w-[1150px] text-balance font-display text-[clamp(38px,5.4vw,76px)] font-extrabold uppercase leading-[0.95] tracking-tight text-white">{title}</h1>
        {subtitle && <p className="mx-auto mt-4 max-w-2xl text-[16px] text-white/90">{subtitle}</p>}
        {children && <div className="mt-6 flex flex-col items-center gap-5">{children}</div>}
        {crumbs && (
          <nav className="mt-6 flex flex-wrap items-center justify-center gap-1 text-sm text-white/85" aria-label="Breadcrumb">
            {crumbs.map(([label, href]) => (
              <span key={href} className="flex items-center gap-1">
                <Link href={href} className="hover:text-gold">{label}</Link>
                <ChevronRight className="h-4 w-4" aria-hidden />
              </span>
            ))}
            <span aria-current="page" className="text-gold">{title}</span>
          </nav>
        )}
      </div>
      <TravelRouteDivider />
    </section>
  );
}

/** Dark strip so pages without a banner still open with the brand colour under the header. */
export function PageTop() {
  return (
    <div className="relative bg-deep">
      <div className="h-44 lg:h-56" />
      <TravelRouteDivider />
    </div>
  );
}
