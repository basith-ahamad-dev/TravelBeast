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
import { PhotoTiles } from "@/components/public/PhotoTiles";
import { toList, whatsappLink } from "@/lib/utils";
import { Bulb, Camera, Car, CheckCircle, Compass, HistoryBook, MapPin, Navigate, Sun, type PlaceIconType } from "@/components/public/PlaceIcons";

function IconBadge({ Icon }: { Icon: PlaceIconType }) {
  return (
    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-ocean to-deep text-white shadow-sm">
      <Icon className="h-6 w-6" aria-hidden />
    </span>
  );
}

type Props = { params: Promise<{ slug: string }> };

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
  const attractions = toList(d.attractions);
  const activities = toList(d.activities);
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
            {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn bg-[#25D366] text-white hover:bg-[#1ebe5a]">Ask on WhatsApp</a>}
          </div>
          {(d.history || attractions.length > 0 || activities.length > 0 || d.bestTime || d.tips) && (
            <div className="mt-14 grid gap-6 lg:grid-cols-3">
              <div className="flex flex-col gap-6 lg:col-span-2">
                {d.history && (
                  <section className="card flex-1 p-6 sm:p-8">
                    <h2 className="flex items-center gap-3 text-2xl"><IconBadge Icon={HistoryBook} />History and heritage</h2>
                    <p className="mt-4 whitespace-pre-line leading-relaxed text-slate-700">{d.history}</p>
                  </section>
                )}
                {(attractions.length > 0 || activities.length > 0) && (
                  <div className="grid gap-6 sm:grid-cols-2">
                    {([["Main attractions", attractions, Camera], ["Things to do", activities, Compass]] as const).map(([label, items, Icon]) =>
                      items.length ? (
                        <section key={label} className="card p-6">
                          <h2 className="flex items-center gap-3 text-xl"><IconBadge Icon={Icon} />{label}</h2>
                          <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
                            {items.map((i) => <li key={i} className="flex gap-2.5"><CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-ocean" aria-hidden />{i}</li>)}
                          </ul>
                        </section>
                      ) : null,
                    )}
                  </div>
                )}
              </div>
              <aside className="card flex flex-col gap-6 p-6 sm:p-8">
                <h2 className="text-2xl">At a glance</h2>
                <div className="flex flex-1 flex-col justify-between gap-5">
                {(d.location || d.country) && (
                  <div className="flex gap-3">
                    <IconBadge Icon={MapPin} />
                    <div className="min-w-0">
                      <h3 className="text-sm">Location</h3>
                      <p className="mt-0.5 text-sm text-slate-600">{d.location || d.country}</p>
                      <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-ocean hover:underline"><Navigate className="h-4 w-4" aria-hidden /> Open in Google Maps</a>
                    </div>
                  </div>
                )}
                {km !== null && (
                  <div className="flex gap-3">
                    <IconBadge Icon={Car} />
                    <div><h3 className="text-sm">From Colombo</h3><p className="mt-0.5 text-sm text-slate-600">{distanceLabel(km)}</p></div>
                  </div>
                )}
                {d.bestTime && (
                  <div className="flex gap-3">
                    <IconBadge Icon={Sun} />
                    <div><h3 className="text-sm">Best time to visit</h3><p className="mt-0.5 text-sm text-slate-600">{d.bestTime}</p></div>
                  </div>
                )}
                {d.tips && (
                  <div className="flex gap-3">
                    <IconBadge Icon={Bulb} />
                    <div><h3 className="text-sm">Visitor tips</h3><p className="mt-0.5 text-sm text-slate-600">{d.tips}</p></div>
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
