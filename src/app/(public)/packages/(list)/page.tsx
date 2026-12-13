import type { Metadata } from "next";
import { PackageCard } from "@/components/public/PackageCard";
import { PageBanner } from "@/components/public/PageBanner";
import { sitePhoto } from "@/data/site-photos";
import { DisplayHeading } from "@/components/ui/DisplayHeading";
import { TourExplorer } from "@/components/tours/TourExplorer";
import { TourEnquiryModal } from "@/components/tours/TourEnquiryModal";
import { toCard } from "@/components/tours/TourCard";
import { jsonLd } from "@/components/tours/Sections";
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
  const [tours, categories, settings, { items: more }] = await Promise.all([
    listTours(),
    db.tourCategory.findMany({ orderBy: { sortOrder: "asc" } }),
    getSettings(),
    listPackages({ page: 1 }),
  ]);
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

      <section id="custom" className="section scroll-mt-4 bg-mist">
        <div className="container-page">
          <DisplayHeading script="Made for you" title="Custom Tour" accent="Request">Cannot find the right fit? Tell us what you have in mind.</DisplayHeading>
          <div className="mt-8 flex justify-center"><TourEnquiryModal label="Request a custom tour" whatsapp={settings.whatsapp} email={settings.email} phone={settings.phone} /></div>
        </div>
      </section>
    </>
  );
}
