import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, ChevronDown, ChevronRight, Navigation, X } from "lucide-react";
import { CalendarClock, DoubleBed, Group, Guide, HeartPulse, StartFlag, Tickets, Van, WifiFree } from "@/components/tours/FactIcons";
import { MapPin } from "@/components/ui/ContactIcons";
import { ReviewCard } from "@/components/public/ReviewCard";
import { PageBanner } from "@/components/public/PageBanner";
import { SmartImage } from "@/components/ui/SmartImage";
import { TourCard, toCard } from "@/components/tours/TourCard";
import { TourEnquiryModal } from "@/components/tours/TourEnquiryModal";
import { TourMap } from "@/components/tours/TourMap";
import { ShowMoreGrid } from "@/components/tours/ShowMoreGrid";
import { directions, faqs } from "@/components/tours/content";
import { jsonLd } from "@/components/tours/Sections";
import { getSettings } from "@/lib/queries";
import { formatDuration, toList } from "@/lib/utils";
import { getTour, listTours, pricingConfig } from "@/server/tours";

type Props = { params: Promise<{ slug: string }> };

// cache each page on its first visit (refreshed by admin edits and every 5 minutes)
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = await getTour((await params).slug);
  if (!t) return { title: "Tour not found" };
  const title = `${t.title} (${t.durationDays} Days)`;
  const url = `/sri-lanka-tour-packages/${t.slug}`;
  return {
    title,
    description: t.shortDescription,
    alternates: { canonical: url },
    openGraph: { title, description: t.shortDescription, url, images: [t.coverUrl || "/images/brand/logo.jpg"], siteName: "TravelBeast Tourism" },
  };
}

const h2 = "h-detail";
const factIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  Duration: CalendarClock, Travellers: Group, Accommodation: DoubleBed, Vehicle: Van, "Travel support": Guide, "Tour start and end": StartFlag,
  "Internet connection": WifiFree, Medical: HeartPulse, Other: Tickets,
};

export default async function TourPage({ params }: Props) {
  const t = await getTour((await params).slug);
  if (!t) notFound();
  const [settings, all] = await Promise.all([getSettings(), listTours()]);
  const config = pricingConfig(t);
  const related = all
    .filter((o) => o.id !== t.id)
    .sort((a, b) => Number(b.categoryId === t.categoryId) - Number(a.categoryId === t.categoryId) || Math.abs(a.durationDays - t.durationDays) - Math.abs(b.durationDays - t.durationDays))
    .slice(0, 3);
  const places = t.stops.map((s) => s.destination);
  // only places with a map pin can be drawn on the route map
  const pins = places.flatMap((p) => (p.lat != null && p.lng != null ? [{ name: p.name, lat: p.lat, lng: p.lng }] : []));
  const rating = t.reviews.length ? t.reviews.reduce((n, r) => n + r.rating, 0) / t.reviews.length : null;
  const base = process.env.SITE_URL || "http://localhost:3000";
  const abs = (p: string) => new URL(p, base).href;

  const facts: [string, string][] = [
    ["Duration", formatDuration(t.durationDays, t.durationNights)],
    ["Travellers", `${t.minTravellers}-${t.maxTravellers} People`],
    ["Accommodation", t.accommodation],
    ["Vehicle", t.transport],
    ["Travel support", t.travelSupport],
    ["Tour start and end", t.startEnd],
    ["Internet connection", t.internet],
    ["Medical", t.medical],
    ["Other", t.other],
  ];

  return (
    <>
      {jsonLd({
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "TouristTrip",
            name: t.title,
            description: t.shortDescription,
            image: t.coverUrl ? abs(t.coverUrl) : undefined,
            itinerary: places.map((p) => ({ "@type": "Place", name: p.name, ...(p.lat != null && p.lng != null && { geo: { "@type": "GeoCoordinates", latitude: p.lat, longitude: p.lng } }) })),
            provider: { "@type": "TravelAgency", name: settings.companyName },
          },
          {
            "@type": "BreadcrumbList",
            itemListElement: [["Home", "/"], ["Packages", "/packages"], [t.title, `/sri-lanka-tour-packages/${t.slug}`]].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(path) })),
          },
        ],
      })}

      <PageBanner
        script={t.category.name}
        title={t.title}
        subtitle={t.shortDescription}
        image={t.coverUrl}
        crumbs={[["Home", "/"], ["Packages", "/packages"]]}
      >
        <p className="flex flex-wrap justify-center gap-x-6 gap-y-1 font-semibold">
          <span>{formatDuration(t.durationDays, t.durationNights)}</span>
          {rating !== null && <span>★ {rating.toFixed(1)} from {t.reviews.length} review{t.reviews.length === 1 ? "" : "s"}</span>}
        </p>
        <a href="#enquire" className="btn-primary">Enquire about this tour</a>
      </PageBanner>

      <div className="container-page space-y-14 py-12">
        <section>
          <h2 className={h2}>Package overview</h2>
          <span className="mt-3 block h-1 w-16 rounded-full bg-sunset" aria-hidden />
          {t.overview && <p className="mt-5 whitespace-pre-line text-[17px] leading-8 text-slate-600">{t.overview}</p>}
          <dl className="mt-7 grid gap-x-10 rounded-3xl border border-ocean/20 bg-mist px-5 py-3 sm:grid-cols-2 sm:px-8">
            {facts.filter(([, v]) => v).map(([k, v]) => {
              const Icon = factIcons[k] ?? Check;
              return (
                <div key={k} className="relative flex min-h-[84px] flex-col justify-center border-b border-ocean/15 py-4 pl-16">
                  <dt className="text-xs uppercase tracking-widest text-slate-500">
                    <span className="absolute left-0 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white text-ocean shadow-sm" aria-hidden>
                      <Icon className="h-6 w-6" />
                    </span>
                    {k}
                  </dt>
                  <dd className="mt-1 font-semibold leading-snug text-ink">{v}</dd>
                </div>
              );
            })}
          </dl>
          {t.images.length > 0 && (
            <ul className="mt-6 grid gap-3 sm:grid-cols-3">
              {t.images.map((i) => <li key={i.id} className="relative aspect-[4/3] overflow-hidden rounded-2xl"><SmartImage src={i.url} alt={i.alt || `${t.title} photo`} /></li>)}
            </ul>
          )}
        </section>

        {t.days.length > 0 && (
          <section>
            <h2 className={h2}>Day-by-day itinerary</h2>
            <ol className="ml-1.5 mt-6 space-y-3 border-l-2 border-dashed border-ocean/40 pl-5 sm:pl-8">
              {t.days.map((d) => (
                <li key={d.id} className="relative">
                  <span className="absolute -left-[27px] top-6 h-3 w-3 rounded-full bg-sunset sm:-left-[39px]" aria-hidden />
                  <details className="card group" open={d.dayNumber === 1}>
                    <summary className="flex cursor-pointer list-none items-center gap-4 p-4 sm:p-5">
                      <span className="shrink-0 rounded-full bg-ocean px-3 py-1 text-sm font-bold text-white">Day {d.dayNumber}</span>
                      <span className="flex-1">
                        <span className="block font-heading font-semibold">{d.title}</span>
                        {d.destination && <span className="text-sm text-slate-500">{d.destination}</span>}
                      </span>
                      <ChevronDown className="h-5 w-5 shrink-0 transition group-open:rotate-180" aria-hidden />
                    </summary>
                    <div className={d.imageUrl ? "grid gap-5 border-t border-slate-100 p-5 md:grid-cols-[1fr_240px]" : "border-t border-slate-100 p-5"}>
                      <div>
                        <p className="whitespace-pre-line">{d.activities}</p>
                        <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                          {[["Distance", d.distance], ["Journey time", d.travelTime], ["Overnight", d.overnight], ["Meals", d.meals]].filter(([, v]) => v).map(([k, v]) => (
                            <div key={k}><dt className="inline text-slate-500">{k}: </dt><dd className="inline font-medium">{v}</dd></div>
                          ))}
                        </dl>
                      </div>
                      {d.imageUrl && (
                        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
                          <SmartImage src={d.imageUrl} alt={`Day ${d.dayNumber}: ${d.destination || d.title}`} sizes="(min-width:768px) 240px, 100vw" />
                        </div>
                      )}
                    </div>
                  </details>
                </li>
              ))}
            </ol>
          </section>
        )}

        <section>
          <h2 className={h2}>Destinations covered</h2>
          <div className="mt-6"><TourMap stops={pins} /></div>
          <p className="mt-2 text-xs text-slate-500">The tour starts and ends in Colombo. Pins are numbered in visiting order; the dashed line is not the driving route.</p>
          <ShowMoreGrid className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {places.map((p) => (
              <li key={p.id} id={`place-${p.slug}`} className="card scroll-mt-6 overflow-hidden">
                <div className="relative aspect-[16/10]"><SmartImage src={p.coverUrl} alt={`${p.name}, Sri Lanka`} /></div>
                <div className="p-5">
                  <h3 className="text-xl">{p.name}</h3>
                  <p className="flex items-start gap-1.5 text-sm text-slate-500"><MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /><span>{p.location}</span></p>
                  <p className="mt-2 text-sm">{p.shortDescription}</p>
                  {p.history && (
                    <div className="mt-3 text-sm">
                      <h4 className="text-sm">History</h4>
                      <p className="whitespace-pre-line text-slate-600">{p.history}</p>
                    </div>
                  )}
                  {p.bestTime && <p className="mt-3 text-sm"><strong>Best time to visit:</strong> <span className="text-slate-600">{p.bestTime}</span></p>}
                  {([["Main attractions", toList(p.attractions)], ["Things to do", toList(p.activities)]] as const).map(([label, items]) =>
                    items.length ? (
                      <div key={label} className="mt-3 text-sm">
                        <h4 className="text-sm">{label}</h4>
                        <p className="text-slate-600">{items.join(" · ")}</p>
                      </div>
                    ) : null,
                  )}
                  {p.tips && <p className="mt-3 text-sm"><strong>Tip:</strong> <span className="text-slate-600">{p.tips}</span></p>}
                  <a className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ocean hover:underline" href={directions(p)} target="_blank" rel="noopener noreferrer">
                    <Navigation className="h-4 w-4" aria-hidden /> Google Maps directions
                  </a>
                </div>
              </li>
            ))}
          </ShowMoreGrid>
        </section>

        <section className="grid gap-5 md:grid-cols-2">
          {([["What is included", t.inclusions, Check, "text-emerald-600"], ["What is not included", t.exclusions, X, "text-sunset"]] as const).map(([label, items, Icon, color]) => (
            <div key={label} className="card p-6">
              <h2 className="h-detail !text-2xl">{label}</h2>
              <ul className="mt-3 space-y-2">
                {items.map((i) => <li key={i.id} className="flex gap-2"><Icon className={`mt-1 h-4 w-4 shrink-0 ${color}`} aria-hidden />{i.text}</li>)}
              </ul>
            </div>
          ))}
        </section>

        <section id="enquire" className="scroll-mt-6">
          <h2 className={h2}>Enquire about this trip</h2>
          <p className="mt-2 text-sm text-slate-600">Send an enquiry, or reach us on WhatsApp, by email or by phone.</p>
          <div className="mt-5">
            <TourEnquiryModal label="Enquire about this trip" whatsapp={settings.whatsapp} email={settings.email} phone={settings.phone} tour={{ id: t.id, title: t.title, days: t.durationDays, nights: t.durationNights, accommodationOptions: config.accommodationOptions.map(({ id, label }) => ({ id, label })), roomOptions: config.roomOptions.map(({ id, label }) => ({ id, label })), extras: config.extras.map(({ id, label }) => ({ id, label })) }} />
          </div>
        </section>

        {t.reviews.length > 0 && (
          <section>
            <h2 className={h2}>Customer reviews</h2>
            <div className="mt-6 grid gap-5 md:grid-cols-3">{t.reviews.map((r) => <ReviewCard key={r.id} r={r} />)}</div>
          </section>
        )}

        <section>
          <h2 className={h2}>Questions about this tour</h2>
          <div className="mt-6 space-y-3">
            {faqs.slice(0, 4).map(([q, a]) => (
              <details key={q} className="card p-5">
                <summary className="cursor-pointer font-semibold">{q}</summary>
                <p className="mt-2 text-sm text-slate-600">{a}</p>
              </details>
            ))}
          </div>
          <p className="mt-4 text-sm">Want something different? <Link href="/packages#custom" className="font-semibold text-ocean">Send a custom tour request</Link>.</p>
        </section>

        {related.length > 0 && (
          <section>
            <h2 className={h2}>Related tour packages</h2>
            <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{related.map((r, i) => <li key={r.id}><TourCard t={toCard(r)} index={i} /></li>)}</ul>
          </section>
        )}
      </div>
    </>
  );
}
