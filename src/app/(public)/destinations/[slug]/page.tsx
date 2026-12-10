import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageBanner } from "@/components/public/PageBanner";
import { PackageCard } from "@/components/public/PackageCard";
import { TourCard, toCard } from "@/components/tours/TourCard";
import { ShowMoreGrid } from "@/components/tours/ShowMoreGrid";
import { listTours } from "@/server/tours";
import { ImageGallery } from "@/components/public/ImageGallery";
import { CtaSection } from "@/components/public/CtaSection";
import { getDestinationBySlug, getSettings, listDestinations } from "@/lib/queries";
import { distanceLabel, placeBySlug } from "@/data/places";
import { TipsList } from "@/components/public/TipsList";
import { PhotoTiles } from "@/components/public/PhotoTiles";
import { toList, whatsappLink } from "@/lib/utils";
import { CheckCircle, MapPin, Navigate } from "@/components/public/PlaceIcons";
import { WhatsApp } from "@/components/ui/BrandIcons";

function IconBadge({ src }: { src: string }) {
  return (
    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-ocean to-deep shadow-sm" aria-hidden>
      <span
        className="block h-[18px] w-[18px] bg-white"
        style={{ WebkitMask: `url(${src}) center / contain no-repeat`, mask: `url(${src}) center / contain no-repeat` }}
      />
    </span>
  );
}

type Props = { params: Promise<{ slug: string }> };

// cache each page on its first visit (refreshed by admin edits and every 5 minutes)
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await getDestinationBySlug((await params).slug);
  return d ? { title: d.name, description: d.shortDescription } : { title: "Destination not found" };
}

export default async function DestinationPage({ params }: Props) {
  const d = await getDestinationBySlug((await params).slug);
  if (!d) notFound();
  const [settings, all, tours] = await Promise.all([getSettings(), listDestinations(), listTours()]);
  // tour packages that visit this place (matched by slug), most popular first
  const placeTours = tours.filter((t) => t.stops.some((s) => s.destination.slug === d.slug));
  const place = placeBySlug.get(d.slug);
  const wa = whatsappLink(settings.whatsapp, `Hello TravelBeast, I would like to visit ${d.name}.`);
  // same province, closest first (by distance from Colombo)
  const kmOf = (o: { slug: string; distanceKm: number | null }) => o.distanceKm ?? placeBySlug.get(o.slug)?.km ?? null;
  const km = kmOf(d);
  const gap = (o: (typeof all)[number]) => Math.abs((kmOf(o) ?? 999) - (km ?? 0));
  const nearby = all
    .filter((o) => o.id !== d.id && o.country === d.country && o.coverUrl)
    .sort((a, b) => gap(a) - gap(b))
    .slice(0, 4);
  const attractions = toList(d.attractions).slice(0, 6);
  const activities = toList(d.activities).slice(0, 6);
  const tipLines = (d.tips ?? "").split(/\r?\n/).map((l) => l.replace(/^\s*[•\-*]\s*/, "").trim()).filter(Boolean);
  const historyParas = (d.history ?? "").split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${d.name}, Sri Lanka`)}`;
  const gallery = [
    ...(d.coverUrl && !d.galleryImages.some((g) => g.url === d.coverUrl) ? [{ url: d.coverUrl, alt: d.name }] : []),
    ...d.galleryImages.map((g) => ({ url: g.url, alt: g.title })),
  ];

  return (
    <>
      <PageBanner script="Discover" crumbs={[["Home", "/"], ["Destinations", "/destinations"]]} title={d.name} subtitle={d.country ? `${d.country} · ${d.shortDescription}` : d.shortDescription} image={d.coverUrl} />
      <section className="section">
        <div className="container-page">
          {d.description && <p className="mx-auto max-w-3xl whitespace-pre-line text-center text-lg text-slate-700">{d.description}</p>}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            {(d.location || d.country) && <span className="badge border border-ocean/30 px-4! py-1.5! text-deep"><MapPin className="mr-1 inline h-4 w-4" aria-hidden />{d.location || d.country}</span>}
            {km !== null && <span className="badge bg-gold px-4! py-1.5! text-deep">{distanceLabel(km)}</span>}
            {place?.themes.map((t) => (
              <Link key={t} href={`/destinations?theme=${t}`} className="badge border border-ocean/30 px-4! py-1.5! text-deep hover:bg-mist">{t}</Link>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/contact" className="btn-blue">Plan a trip to {d.name}</Link>
            {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn bg-[#25D366] text-white hover:bg-[#1ebe5a]"><WhatsApp className="mr-2 h-5 w-5" aria-hidden />Ask on WhatsApp</a>}
          </div>
          {(d.history || attractions.length > 0 || activities.length > 0 || d.bestTime || d.tips) && (
            <div className="mt-10 grid gap-4 lg:grid-cols-[1fr_300px]">
              <div className="flex flex-col gap-4">
                {d.history && (
                  <section className="card border-2! border-ocean/40! p-5">
                    <h2 className="flex items-center gap-2.5 text-lg"><IconBadge src="/icons/history.png" />History and heritage</h2>
                    <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-700">
                      {historyParas.slice(0, 2).map((p, i) => <p key={i}>{p}</p>)}
                    </div>
                  </section>
                )}
                {(attractions.length > 0 || activities.length > 0) && (
                  <div className="grid flex-1 gap-4 sm:grid-cols-2">
                    {([["Main attractions", attractions, "/icons/attractions.png"], ["Things to do", activities, "/icons/activities.png"]] as const).map(([label, items, Icon]) =>
                      items.length ? (
                        <section key={label} className="card border-2! border-ocean/40! p-5">
                          <h2 className="flex items-center gap-2.5 text-lg"><IconBadge src={Icon} />{label}</h2>
                          <ul className="mt-3 space-y-1.5 text-[13px] leading-snug text-slate-700">
                            {items.map((i) => <li key={i} className="flex gap-2"><CheckCircle className="mt-px h-4 w-4 shrink-0 text-ocean" aria-hidden />{i}</li>)}
                          </ul>
                        </section>
                      ) : null,
                    )}
                  </div>
                )}
              </div>
              <aside className="card border-2! border-ocean/40! flex flex-col gap-3 p-5">
                <h2 className="text-lg">At a glance</h2>
                <div className="flex flex-col divide-y divide-slate-100 [&>div]:py-3 first:[&>div]:pt-0 last:[&>div]:pb-0">
                {(d.location || d.country) && (
                  <div className="flex gap-3">
                    <IconBadge src="/icons/location.png" />
                    <div className="min-w-0">
                      <h3 className="text-[13px]">Location</h3>
                      <p className="mt-0.5 text-[13px] leading-snug text-slate-600">{d.location || d.country}</p>
                      <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1.5 text-[13px] font-semibold text-ocean hover:underline"><Navigate className="h-4 w-4" aria-hidden /> Open in Google Maps</a>
                    </div>
                  </div>
                )}
                {km !== null && (
                  <div className="flex gap-3">
                    <IconBadge src="/icons/car.png" />
                    <div><h3 className="text-[13px]">From Colombo</h3><p className="mt-0.5 text-[13px] leading-snug text-slate-600">{distanceLabel(km)}</p></div>
                  </div>
                )}
                {d.bestTime && (
                  <div className="flex gap-3">
                    <IconBadge src="/icons/besttime.png" />
                    <div><h3 className="text-[13px]">Best time to visit</h3><p className="mt-0.5 whitespace-pre-line text-[13px] leading-snug text-slate-600">{d.bestTime}</p></div>
                  </div>
                )}
                {d.tips && (
                  <div className="flex gap-3">
                    <IconBadge src="/icons/tips.png" />
                    <div className="min-w-0"><h3 className="text-[13px]">Visitor tips</h3><TipsList items={tipLines} /></div>
                  </div>
                )}
                </div>
              </aside>
            </div>
          )}
          {gallery.length > 0 && (
            <div className="mt-12">
              <h2 className="mb-6 text-2xl sm:text-3xl">Gallery</h2>
              <ImageGallery items={gallery} layout="grid" initial={5} />
            </div>
          )}
          <div className="mt-16">
            <h2 className="mb-6 text-2xl sm:text-3xl">Packages in {d.name}</h2>
            {d.packages.length === 0 && placeTours.length === 0 ? (
              <p className="rounded-2xl bg-mist p-10 text-center text-slate-600">No packages here yet. Contact us for a custom trip!</p>
            ) : (
              <ShowMoreGrid className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {placeTours.map((t, i) => <li key={t.id}><TourCard t={toCard(t)} index={i} /></li>)}
                {d.packages.map((p, i) => <li key={p.id}><PackageCard pkg={p} index={i} /></li>)}
              </ShowMoreGrid>
            )}
          </div>
          {nearby.length > 0 && (
            <div className="mt-16">
              <h2 className="text-2xl sm:text-3xl">More in {d.country}</h2>
              <PhotoTiles aspect="aspect-[4/5]" items={nearby.map((n) => ({ name: n.name, image: n.coverUrl!, href: `/destinations/${n.slug}` }))} />
            </div>
          )}
        </div>
      </section>
      <CtaSection whatsapp={settings.whatsapp} />
    </>
  );
}
