import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { MapPin } from "@/components/ui/ContactIcons";
import { PackageCard } from "@/components/public/PackageCard";
import { PageBanner } from "@/components/public/PageBanner";
import { sitePhoto } from "@/data/site-photos";
import { ReviewCard } from "@/components/public/ReviewCard";
import { DisplayHeading } from "@/components/ui/DisplayHeading";
import { SmartImage } from "@/components/ui/SmartImage";
import { TourExplorer } from "@/components/tours/TourExplorer";
import { TourEnquiry } from "@/components/tours/TourEnquiry";
import { toCard } from "@/components/tours/TourCard";
import { GuideSections, jsonLd } from "@/components/tours/Sections";
import { db } from "@/lib/db";
import { getSettings, listPackages } from "@/lib/queries";
import { listTours } from "@/server/tours";

const title = "Sri Lanka Tour Packages";
const description = "Sri Lanka tour packages from 4 to 10 days: ancient cities, hill country trains, safaris and beaches. Enquire with TravelBeast Tourism.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/packages" },
  openGraph: { title, description, url: "/packages", images: ["/images/tours/TP-4.jpg"] },
};

export default async function PackagesPage() {
  const [tours, categories, settings, reviews, { items: more }] = await Promise.all([
    listTours(),
    db.tourCategory.findMany({ orderBy: { sortOrder: "asc" } }),
    getSettings(),
    db.review.findMany({ where: { published: true, tourId: { not: null } }, include: { images: true }, orderBy: { createdAt: "desc" }, take: 6 }),
    listPackages({ page: 1 }),
  ]);
  const places = [...new Map(tours.flatMap((t) => t.stops.map((s) => [s.destination.id, s.destination] as const))).values()].sort((a, b) => a.name.localeCompare(b.name));
  const base = process.env.SITE_URL || "http://localhost:3000";

  return (
    <>
      {jsonLd({
        "@context": "https://schema.org",
        "@type": "ItemList",
        itemListElement: tours.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.title, url: new URL(`/sri-lanka-tour-packages/${t.slug}`, base).href })),
      })}
      <PageBanner
        script="Experience the island"
        title={title}
        subtitle="From ancient kingdoms and misty mountains to golden beaches and unforgettable wildlife adventures, experience the beauty of Sri Lanka with TravelBeast Tourism."
        image={sitePhoto(settings, "bannerPackages")}
      >
        <a href="#packages" className="btn-primary">Explore Packages</a>
      </PageBanner>

      <section id="packages" className="container-page scroll-mt-4 pb-16 pt-8">
        <DisplayHeading script="Choose your journey" title="Our" accent="Packages" />
        <div className="mt-8">
          <TourExplorer tours={tours.map(toCard)} categories={categories.map(({ slug, name }) => ({ slug, name }))} />
        </div>
      </section>

      {/* packages added under Admin > Packages */}
      {more.length > 0 && (
        <section className="container-page pb-16">
          <DisplayHeading script="Also available" title="More" accent="Packages" />
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{more.map((p, i) => <PackageCard key={p.id} pkg={p} index={i} />)}</div>
        </section>
      )}

      {places.length > 0 && (
        <section className="section bg-mist">
          <div className="container-page">
            <DisplayHeading script="Where you will go" title="Tour" accent="Destinations" />
            <ul className="mt-10 flex flex-wrap justify-center gap-5">
              {places.map((d) => (
                <li key={d.id} className="card flex w-full flex-col overflow-hidden sm:w-[calc(50%-0.625rem)] lg:w-[calc(25%-0.9375rem)]">
                  <div className="relative aspect-[16/10] bg-gradient-to-br from-ocean to-deep">
                    {d.imageUrl ? (
                      <SmartImage src={d.imageUrl} alt={d.imageAlt || `${d.name}, Sri Lanka`} sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw" />
                    ) : (
                      <MapPin className="absolute right-4 top-4 h-10 w-10 text-white/30" aria-hidden />
                    )}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-deep/90 to-transparent px-4 pb-3 pt-10">
                      <h3 className="text-xl text-white">{d.name}</h3>
                    </div>
                  </div>
                  <ul className="flex-1 divide-y divide-slate-100 px-4 py-1 text-sm">
                    {tours.filter((t) => t.stops.some((s) => s.destinationId === d.id)).map((t) => (
                      <li key={t.id}>
                        <Link className="flex items-center justify-between gap-2 py-2.5 text-ink hover:text-ocean" href={`/sri-lanka-tour-packages/${t.slug}#place-${d.slug}`}>
                          {t.title}
                          <ChevronRight className="h-4 w-4 shrink-0 text-sunset" aria-hidden />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <GuideSections />

      {reviews.length > 0 && (
        <section className="section container-page">
          <DisplayHeading script="From our travellers" title="Customer" accent="Reviews" />
          <div className="mt-10 grid gap-5 md:grid-cols-3">{reviews.map((r) => <ReviewCard key={r.id} r={r} />)}</div>
        </section>
      )}

      <section id="custom" className="section scroll-mt-4 bg-mist">
        <div className="container-page">
          <DisplayHeading script="Made for you" title="Custom Tour" accent="Request">Cannot find the right fit? Tell us what you have in mind.</DisplayHeading>
          <div className="mt-8"><TourEnquiry whatsapp={settings.whatsapp} email={settings.email} phone={settings.phone} /></div>
        </div>
      </section>
    </>
  );
}
