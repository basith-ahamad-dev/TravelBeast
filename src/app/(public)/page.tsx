import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Star } from "lucide-react";
import { ExploreNavigationCards } from "@/components/public/ExploreNavigationCards";
import { activities } from "@/data/activities";
import { SmartImage } from "@/components/ui/SmartImage";
import { PillButton } from "@/components/ui/PillButton";
import { Watermark } from "@/components/ui/DisplayHeading";
import { Carousel } from "@/components/ui/Carousel";
import { SriLankaMap } from "@/components/public/SriLankaMap";
import { Facebook, Instagram, TikTok, WhatsApp, XTwitter } from "@/components/ui/BrandIcons";
import { cn } from "@/lib/utils";
import { fromGoogle } from "@/components/public/ReviewBadges";
import { whatsappLink } from "@/lib/utils";
import { getSettings, listDestinations, publishedReviews } from "@/lib/queries";

const fallbackAbout = [
  "We plan every TravelBeast trip around the traveller: clean, well-kept stays, smooth transfers and itineraries designed so the whole experience flows seamlessly.",
  "We are dedicated to providing you a quality travel experience with lots of fun and personal service. You will find a team that enjoys what they do, and everyone looks forward to sharing their knowledge and love of the places we visit with you.",
];

function timeAgo(d: Date) {
  const days = Math.max(0, Math.floor((Date.now() - new Date(d).getTime()) / 86_400_000));
  if (days < 1) return "today";
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
  const m = Math.floor(days / 30);
  if (m < 12) return `${m} month${m === 1 ? "" : "s"} ago`;
  const y = Math.floor(m / 12);
  return `${y} year${y === 1 ? "" : "s"} ago`;
}

const Buttons = ({ className }: { className?: string }) => (
  <div className={cn("mt-12 flex flex-wrap justify-center gap-4", className)}>
    <PillButton href="/contact" variant="crimson">Group Booking</PillButton>
    <PillButton href="/packages" variant="green">Book Your Trip</PillButton>
  </div>
);

/** Template heading: green script line over a condensed title whose second part is red (yellow on dark). */
function Heading({ script, title, accent, dark, stacked, children }: { script: string; title: string; accent: string; dark?: boolean; stacked?: boolean; children?: React.ReactNode }) {
  return (
    <div className="relative mx-auto max-w-4xl text-center">
      <p className={cn("relative z-10 -mb-2 font-script text-[36px] leading-none sm:text-[52px]", dark ? "text-gold" : "text-ocean")}>{script}</p>
      <h2 className={cn("font-display text-[clamp(34px,4.8vw,64px)] font-extrabold uppercase leading-[0.95] tracking-tight", dark ? "text-white" : "text-ink")}>
        {title} <span className={cn(stacked && "block", dark ? "text-gold" : "text-sunset")}>{accent}</span>
      </h2>
      {children && <p className={cn("mx-auto mt-4 max-w-xl text-[15px]", dark ? "text-white/90" : "text-ink")}>{children}</p>}
    </div>
  );
}

// the file is square with wide margins, so crop it to the lettering
const googleLogo = <img src="/google-logo.png" alt="Google" className="h-9 w-24 object-cover" />;

export default async function HomePage() {
  const [settings, allDest, reviews] = await Promise.all([
    getSettings(),
    listDestinations(),
    publishedReviews(9),
  ]);

  const name = settings.companyName || "TravelBeast Tourism";
  // always shown in the hero; falls back to the platform's home page until a profile URL is set in Admin > Settings
  const socials = [
    { href: settings.facebookUrl || "https://www.facebook.com", label: "Facebook", Icon: Facebook },
    { href: settings.instagramUrl || "https://www.instagram.com", label: "Instagram", Icon: Instagram },
    { href: settings.tiktokUrl || "https://www.tiktok.com", label: "TikTok", Icon: TikTok },
    { href: "https://x.com", label: "X", Icon: XTwitter },
    { href: whatsappLink(settings.whatsapp) || "https://www.whatsapp.com", label: "WhatsApp", Icon: WhatsApp },
  ];

  const aboutParas = (settings.aboutText || "").split(/\n+/).map((p) => p.trim()).filter(Boolean);
  const aboutLead = aboutParas[0] ?? fallbackAbout[0];
  const aboutRest = aboutParas.length > 1 ? aboutParas.slice(1) : [settings.mission, settings.vision].filter(Boolean).length ? [settings.mission, settings.vision].filter(Boolean) : [fallbackAbout[1]];

  const featuredDest = allDest.slice(0, 6);

  return (
    <>
      {/* ============ HERO ============ */}
      <div className="relative">
        <section className="relative isolate flex h-[calc(100svh-108px)] max-h-[760px] min-h-[500px] flex-col items-center justify-center overflow-hidden bg-deep xl:h-[calc(100svh-128px)]">
          {/* the panorama sits at the bottom at its natural proportions (nothing cropped on desktop); its navy sky fades
              into the section colour above it, so the heading reads on clean dark blue */}
          <div
            className="absolute inset-x-0 bottom-0 h-[72%]"
            style={{ WebkitMaskImage: "linear-gradient(to bottom,transparent 0,#000 22%)", maskImage: "linear-gradient(to bottom,transparent 0,#000 22%)" }}
          >
            <SmartImage src="/hero-sunrise.png" alt="Sunrise over Sri Lanka with a white stupa, coconut palms and Sigiriya rock, above a border of heritage silhouettes" sizes="100vw" priority className="object-[12%_100%] lg:object-bottom" />
          </div>
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-b from-transparent to-white" />
          <Watermark text="Adventures" className="top-6 z-0 text-white/[0.07]" />

          {/* left progress tick */}
          <div aria-hidden className="absolute left-[88px] top-[130px] hidden h-[250px] w-[3px] bg-gradient-to-b from-gold from-0% via-gold via-50% to-white/40 to-50% xl:block" />

          <div className="container-page relative z-10 text-center text-white">
            <p className="font-script text-[clamp(36px,min(5.3vw,8svh),70px)] leading-none text-gold">Welcome to {name}</p>
            <h1 className="mx-auto -mt-1 max-w-[1280px] text-balance font-display text-[clamp(44px,min(6.8vw,12.2svh),108px)] font-extrabold uppercase leading-[0.95] tracking-tight text-white [text-shadow:0_2px_16px_rgba(0,0,0,0.35)]">
              {settings.heroTitle}
            </h1>
            <p className="sr-only">{settings.heroSubtitle}</p>
            <div className="mt-[clamp(14px,2.5svh,24px)] flex flex-wrap justify-center gap-4">
              <PillButton href="/contact" variant="crimson">Book Your Trip</PillButton>
              <PillButton href="#about" variant="green">Discover More</PillButton>
            </div>
            <ul className="mt-4 flex items-center justify-center gap-2.5 lg:hidden">
              {socials.map(({ href, label, Icon }) => (
                <li key={label}>
                  <a href={href!} target="_blank" rel="noopener noreferrer" aria-label={label} className="grid h-9 w-9 place-items-center rounded-full bg-white text-ink shadow-md transition hover:bg-gold">
                    <Icon className="h-[18px] w-[18px]" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* social icons: a column on the right of the hero (desktop), a row under the buttons (mobile/tablet) */}
          <ul className="absolute right-6 top-[190px] z-10 hidden flex-col gap-2.5 lg:flex xl:right-[70px]">
            {socials.map(({ href, label, Icon }) => (
              <li key={label}>
                <a href={href!} target="_blank" rel="noopener noreferrer" aria-label={label} className="grid h-9 w-9 place-items-center rounded-full bg-white text-ink shadow-md transition hover:-translate-y-0.5 hover:bg-gold">
                  <Icon className="h-[18px] w-[18px]" />
                </a>
              </li>
            ))}
          </ul>

        </section>
      </div>

      {/* ============ ABOUT ============ */}
      <section id="about" className="relative scroll-mt-10 overflow-hidden pb-24 pt-20">
        <Watermark text="About Us" className="top-6 text-ocean/[0.08]" />
        <div className="container-page relative grid max-w-[1330px] items-center gap-12 lg:grid-cols-[1fr_1.05fr]">
          <div className="relative pb-24 sm:pb-32">
            <div className="relative aspect-[650/700] w-[88%] overflow-hidden rounded-3xl">
              <SmartImage src="/Tourist_Places/TP-4.jpg" alt="Sigiriya rock fortress at sunset" sizes="(min-width:1024px) 45vw, 90vw" />
            </div>
            <div className="absolute bottom-0 right-0 w-[58%] rounded-3xl bg-white p-3 shadow-lift sm:p-4">
              <div className="relative aspect-[350/278] overflow-hidden rounded-2xl">
                <SmartImage src="/Tourist_Places/TP-9.jpg" alt="Palm-covered headland at Mirissa" sizes="(min-width:1024px) 28vw, 60vw" />
              </div>
            </div>
          </div>

          <div>
            <p className="font-script text-[38px] leading-none text-ocean sm:text-[50px]">Who We Are</p>
            <h2 className="mt-1 max-w-xl font-display text-[clamp(34px,4.6vw,64px)] font-extrabold uppercase leading-[0.95] tracking-tight text-ink">
              Explore adventure with <span className="block text-sunset">{name}</span>
            </h2>
            <div className="mt-7 flex gap-6">
              <span className="w-1 shrink-0 bg-gradient-to-b from-sunset from-35% to-sunset/20 to-35%" aria-hidden />
              <p className="text-[15px] leading-7 text-ink">{aboutLead}</p>
            </div>
            <div className="mt-7 space-y-5 text-[14px] leading-7 text-slate-500">
              {aboutRest.slice(0, 2).map((p, i) => <p key={i}>{p}</p>)}
            </div>
            <div className="mt-8"><PillButton href="/about" variant="green">Read More About Us</PillButton></div>
          </div>
        </div>
      </section>

      {/* ============ EXPLORE CARDS + PHOTO ============ */}
      <section className="relative overflow-hidden bg-mist pt-20">
        <Watermark text="Explore" className="top-0 text-sunset/[0.07]" />
        <div className="relative z-10 pb-16">
          <ExploreNavigationCards />
        </div>

        {/* wide photo, fading in from the white above */}
        <div className="relative -mt-4 h-[clamp(260px,47vw,720px)]">
          <SmartImage src="/Tourist_Places/TP-11.jpg" alt="Elephants beside safari jeeps in Yala National Park" sizes="100vw" />
          <div aria-hidden className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-mist to-transparent" />
        </div>
      </section>

      {/* ============ GREEN CALL TO ACTION ============ */}
      <section className="bg-ocean py-16 text-white lg:py-20">
        <div className="container-page flex max-w-[1330px] flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-script text-[44px] leading-none text-gold sm:text-[66px]">Experience the Island</p>
            <h2 className="mt-2 font-display text-[clamp(40px,5.8vw,80px)] font-extrabold uppercase leading-[0.9] tracking-tight text-white">
              Experience more than <span className="block text-gold">just a holiday</span>
            </h2>
          </div>
          <div>
            <Buttons className="mt-0 lg:justify-end" />
            <p className="mt-4 text-center text-[13px] font-semibold uppercase lg:text-right">Family, group and honeymoon trips planned for you</p>
          </div>
        </div>
      </section>

      {/* ============ FEATURED DESTINATIONS ============ */}
      <section className="relative overflow-hidden pb-24 pt-20">
        <Watermark text="Destinations" className="top-6 text-ocean/[0.08]" />
        <div className="container-page relative">
          <Heading script="Explore the Experience" title="Featured destinations with" accent={name} stacked />

          {featuredDest.length === 0 ? (
            <p className="mt-12 text-center text-slate-600">Destinations will appear here soon.</p>
          ) : (
            <div className={cn("mx-auto mt-14 grid max-w-[1330px] gap-[22px] lg:grid-cols-12", featuredDest.length > 3 ? "lg:grid-rows-[296px_296px_343px]" : "lg:grid-rows-[296px_296px]")}>
              {featuredDest.map((d, i) => {
                const big = i === 0;
                const bottom = Math.max(featuredDest.length - 3, 1);
                const bottomSpan = ({ 1: "lg:col-span-12", 2: "lg:col-span-6", 3: "lg:col-span-4" } as Record<number, string>)[bottom];
                const span = big ? "lg:col-span-7 lg:row-span-2" : i < 3 ? "lg:col-span-5" : bottomSpan;
                return (
                  <Link key={d.id} href={`/destinations/${d.slug}`} className={cn("group relative isolate block min-h-[260px] overflow-hidden rounded-2xl bg-deep", span)}>
                    <SmartImage src={d.coverUrl} alt={d.name} sizes={big ? "(min-width:1024px) 55vw, 100vw" : "(min-width:1024px) 33vw, 100vw"} className="transition duration-700 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/40" />
                    {big && <div aria-hidden className="absolute inset-[14px] rounded-xl border border-white/25" />}
                    <div className={cn("absolute inset-x-0 flex items-center justify-between text-[12px] uppercase tracking-[0.2em] text-white", big ? "top-[14px] mx-[14px] px-[17px] pt-[14px] text-[16px]" : "top-3 mx-3 px-3 pt-1")}>
                      <span>Featured Trips</span>
                      {big ? (
                        <span className="grid h-9 w-9 place-items-center rounded-full bg-ocean text-white"><ArrowUpRight className="h-4 w-4" /></span>
                      ) : (
                        <span className="h-1.5 w-1.5 rounded-full bg-white" aria-hidden />
                      )}
                    </div>
                    {big && <span aria-hidden className="absolute bottom-14 left-7 hidden text-[11px] uppercase tracking-[0.3em] text-white/70 sm:block" style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}>{name}</span>}
                    <div className={cn("absolute bottom-0 left-0 right-0 text-white", big ? "px-14 pb-12" : "px-7 pb-6")}>
                      <h3 className={cn("font-display font-bold uppercase leading-[1.02] text-white", big ? "text-[clamp(28px,3vw,40px)]" : "text-[clamp(26px,2.6vw,36px)]")}>
                        {d.name}
                      </h3>
                      {big && <p className="mt-3 line-clamp-2 max-w-md text-[14px] text-white/90">{d.shortDescription}</p>}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}

          <div className="mt-12 flex flex-wrap justify-center gap-4">
            <Buttons />
          </div>
        </div>
      </section>

      {/* ============ SRI LANKA MAP ============ */}
      <section id="map" className="relative scroll-mt-10 overflow-x-clip bg-[#fcf9ec] pb-20 pt-20">
        <Watermark text="Sri Lanka" className="top-6 text-ocean/[0.08]" />
        <div className="container-page relative">
          <Heading script="Find Your Way" title="Explore" accent="Sri Lanka">
            Hover over a pin, or tap it on your phone, to meet the island&apos;s must-see places and start planning your trip.
          </Heading>
          <div className="mt-12">
            <SriLankaMap />
          </div>
        </div>
      </section>

      {/* ============ ACTIVITIES ============ */}
      <section id="activities" className="relative scroll-mt-10 overflow-hidden bg-ocean pb-16 pt-24 text-white">
        <Watermark text="Activities" className="top-6 text-white/[0.09]" />
        <div className="container-page relative">
          <Heading script="Travel Your Way" title="Explore the" accent={`${name.split(" ")[0]} activities`} dark>
            We are dedicated to providing you a quality travel experience with lots of fun and personal service. You will find a team that enjoys what they do.
          </Heading>
        </div>
        <div className="relative mt-14 lg:pl-[calc((100vw-1330px)/2)]">
          <Carousel variant="activities" trackClassName="gap-8 px-6 lg:px-0">
            {activities.map((a) => (
              <Link
                key={a.title}
                href={a.href}
                className="group relative block h-[478px] w-[78%] shrink-0 snap-start overflow-hidden rounded-2xl sm:w-[330px]"
              >
                <SmartImage src={a.image} alt={a.title} sizes="330px" className="transition duration-700 group-hover:scale-105" />
                <div className={cn("absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t to-transparent", a.tint)} />
                <span className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-white text-ink"><ArrowUpRight className="h-4 w-4" /></span>
                <h3 className="absolute bottom-6 left-5 right-5 font-display text-[24px] font-bold uppercase leading-tight text-white">{a.title}</h3>
              </Link>
            ))}
          </Carousel>
        </div>
      </section>

      {/* ============ GUEST REVIEWS ============ */}
      <section id="reviews" className="relative scroll-mt-10 overflow-hidden pt-20">
        <div className="container-page relative z-10 max-w-[1330px]">
          <Heading script="Client Reviews" title="What our" accent="guests say">
            Hear from travellers who have explored with us.
          </Heading>

          {reviews.length === 0 ? (
            <p className="mx-auto mt-12 max-w-xl rounded-2xl bg-mist p-10 text-center text-slate-600">Be the first to share your TravelBeast story.</p>
          ) : (
            <div className="mt-12">
              <Carousel variant="reviews" trackClassName="gap-8">
                {reviews.map((r, i) => {
                  // Local preview only: unconnected reviews get the Google logo and tick. A production build uses the real data.
                  const demo = process.env.NODE_ENV === "development";
                  const google = demo || fromGoogle(r);
                  const verified = demo || r.verified;
                  return (
                  <figure key={r.id} className="flex w-full shrink-0 snap-start flex-col rounded-2xl border border-slate-200 bg-white px-6 py-7 md:w-[calc((100%-32px)/2)] lg:w-[calc((100%-64px)/3)]">
                    <div className="flex h-9 items-center justify-end">
                      {!google ? (
                        // our own wordmark on reviews that did not come from Google
                        <p aria-hidden className="text-[26px] font-semibold leading-none tracking-tight text-ocean">Travel<span className="text-sunset">Beast</span></p>
                      ) : r.sourceUrl && fromGoogle(r) ? (
                        <a href={r.sourceUrl} target="_blank" rel="noopener noreferrer" aria-label="Read the original review on Google">{googleLogo}</a>
                      ) : (
                        googleLogo
                      )}
                    </div>
                    <svg viewBox="0 0 32 24" className="mt-3 h-6 w-8 fill-sunset" aria-hidden>
                      <path d="M0 24V13C0 5 4 1 12 0v5C8 6 6.500 8 6.500 11H13v13zM19 24V13c0-8 4-12 12-13v5c-4 1-5.500 3-5.500 6H32v13z" />
                    </svg>
                    <div className="mt-4 flex items-center gap-3 text-[14px] uppercase text-ink">
                      <span className="flex gap-0.5" role="img" aria-label={`${r.rating} out of 5 stars`}>
                        {[1, 2, 3, 4, 5].map((i) => <Star key={i} className={cn("h-[18px] w-[18px]", i <= r.rating ? "fill-gold text-gold" : "fill-slate-200 text-slate-200")} aria-hidden />)}
                      </span>
                      {r.rating.toFixed(1)} stars
                    </div>
                    <blockquote className="mt-4 line-clamp-5 text-[16px] leading-7 text-slate-400">{r.text}</blockquote>
                    <div className="mt-auto pt-8">
                      {r.images[0] && (
                        <div className="relative aspect-[3/1] overflow-hidden rounded-xl">
                          <SmartImage src={r.images[0].url} alt={`Photo from ${r.customerName}'s trip`} sizes="400px" />
                        </div>
                      )}
                      <figcaption className="mt-5">
                        <p className="flex items-center gap-1.5 text-[20px] font-bold uppercase text-ink">
                          {r.customerName}
                          {verified && <img src="/verified-tick.png" alt="Verified traveller" title="Verified traveller" className="h-5 w-5 shrink-0" />}
                        </p>
                        <p className="mt-1 flex justify-between gap-3 text-[13px]">
                          <span className="text-slate-400">{timeAgo(r.createdAt)}</span>
                          <span className="text-ink">{name}</span>
                        </p>
                      </figcaption>
                    </div>
                  </figure>
                  );
                })}
              </Carousel>
            </div>
          )}
        </div>

        {/* closing landscape that runs into the footer */}
        <div className="relative mt-6 h-[clamp(300px,44vw,660px)]">
          <SmartImage src="/Tourist_Places/TP-12.jpg" alt="A blue train crossing the Nine Arch Bridge in Ella" sizes="100vw" />
          <div aria-hidden className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white via-white/70 to-transparent" />
          <Watermark text="Adventures" className="top-4 text-white/80" />
        </div>
      </section>
    </>
  );
}
