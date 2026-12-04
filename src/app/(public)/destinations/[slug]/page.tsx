import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageBanner } from "@/components/public/PageBanner";
import { PackageCard } from "@/components/public/PackageCard";
import { ImageGallery } from "@/components/public/ImageGallery";
import { CtaSection } from "@/components/public/CtaSection";
import { getDestinationBySlug, getSettings, listDestinations } from "@/lib/queries";
import { distanceLabel, placeBySlug } from "@/data/places";
import { PhotoTiles } from "@/components/public/PhotoTiles";
import { whatsappLink } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await getDestinationBySlug((await params).slug);
  return d ? { title: d.name, description: d.shortDescription } : { title: "Destination not found" };
}

export default async function DestinationPage({ params }: Props) {
  const d = await getDestinationBySlug((await params).slug);
  if (!d) notFound();
  const [settings, all] = await Promise.all([getSettings(), listDestinations()]);
  const place = placeBySlug.get(d.slug);
  const wa = whatsappLink(settings.whatsapp, `Hello TravelBeast, I would like to visit ${d.name}.`);
  // same province, closest first (by distance from Colombo)
  const gap = (slug: string) => Math.abs((placeBySlug.get(slug)?.km ?? 999) - (place?.km ?? 0));
  const nearby = all
    .filter((o) => o.id !== d.id && o.country === d.country && o.coverUrl)
    .sort((a, b) => gap(a.slug) - gap(b.slug))
    .slice(0, 4);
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
            {place && <span className="badge bg-gold px-4! py-1.5! text-deep">{distanceLabel(place.km)}</span>}
            {place?.themes.map((t) => (
              <Link key={t} href={`/destinations?theme=${t}`} className="badge border border-ocean/30 px-4! py-1.5! text-deep hover:bg-mist">{t}</Link>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/contact" className="btn-blue">Plan a trip to {d.name}</Link>
            {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn bg-[#25D366] text-white hover:bg-[#1ebe5a]">Ask on WhatsApp</a>}
          </div>
          {gallery.length > 0 && (
            <div className="mt-12">
              <h2 className="mb-6 text-2xl sm:text-3xl">Gallery</h2>
              <ImageGallery items={gallery} layout="grid" />
            </div>
          )}
          <div className="mt-16">
            <h2 className="mb-6 text-2xl sm:text-3xl">Packages in {d.name}</h2>
            {d.packages.length === 0 ? (
              <p className="rounded-2xl bg-mist p-10 text-center text-slate-600">No packages here yet. Contact us for a custom trip!</p>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {d.packages.map((p, i) => <PackageCard key={p.id} pkg={p} index={i} />)}
              </div>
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
