import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Star } from "lucide-react";
import { ExploreNavigationCards } from "@/components/public/ExploreNavigationCards";
import { activities } from "@/data/activities";
import { customPhotos, heroSlides, mobileHeroSlides, sitePhoto, type SitePhotoKey } from "@/data/site-photos";
import { SmartImage } from "@/components/ui/SmartImage";
import { PillButton } from "@/components/ui/PillButton";
import { Watermark } from "@/components/ui/DisplayHeading";
import { Carousel } from "@/components/ui/Carousel";
import { SriLankaMap } from "@/components/public/SriLankaMap";
import { Facebook, Instagram, TikTok, WhatsApp } from "@/components/ui/BrandIcons";
import { cn } from "@/lib/utils";
import { fromGoogle } from "@/components/public/ReviewBadges";
import { whatsappLink } from "@/lib/utils";
import { getSettings, listDestinations, publishedReviews } from "@/lib/queries";
import { places, themes } from "@/data/places";
import { homeText } from "@/data/home-content";
import { foods } from "@/data/travel-guide";
import { PhotoTiles } from "@/components/public/PhotoTiles";
import { HeroSlider } from "@/components/public/HeroSlider";
import { LocalTime } from "@/components/public/LocalTime";
import { HeroWaves } from "@/components/public/HeroWaves";
import { BrochureBanner } from "@/components/public/BrochureBanner";
import { SeasonEffects } from "@/components/public/SeasonEffects";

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

/** Template heading: green script line over a condensed title whose second part is red (yellow on dark). */
function Heading({ script, title, accent, dark, stacked, children }: { script: string; title: string; accent: string; dark?: boolean; stacked?: boolean; children?: React.ReactNode }) {
  return (
    <div className="relative mx-auto max-w-4xl text-center">
      <p className={cn("script-line text-[36px] sm:text-[52px]", dark ? "text-gold" : "text-ocean")}>{script}</p>
      <h2 className={cn("font-display text-[clamp(34px,4.8vw,64px)] font-extrabold uppercase leading-[0.95] tracking-tight", dark ? "text-white" : "text-ink")}>
        {title} <span className={cn(stacked && "block", dark ? "text-gold" : "text-sunset")}>{accent}</span>
      </h2>
      {children && <p className={cn("mx-auto mt-4 max-w-xl text-[15px]", dark ? "text-white/90" : "text-ink")}>{children}</p>}
    </div>
  );
}

// the file is square with wide margins, so crop it to the lettering
const googleLogo = <img src="/images/icons/google-logo.png" alt="Google" className="h-16 w-auto object-contain" />;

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
    { href: whatsappLink(settings.whatsapp) || "https://www.whatsapp.com", label: "WhatsApp", Icon: WhatsApp },
  ];

  const aboutParas = (settings.aboutText || "").split(/\n+/).map((p) => p.trim()).filter(Boolean);
  const aboutLead = aboutParas[0] ?? fallbackAbout[0];
  const aboutRest = aboutParas.length > 1 ? aboutParas.slice(1) : [settings.mission, settings.vision].filter(Boolean).length ? [settings.mission, settings.vision].filter(Boolean) : [fallbackAbout[1]];

  const featuredDest = allDest.slice(0, 6);
  const codeVars = { destinations: allDest.length, places: places.length, phone: settings.phone, email: settings.email, whatsapp: settings.whatsapp, address: settings.address };
  const t = homeText(settings.homeContent, { brand: name, count: allDest.length, ...codeVars });
  const tp = homeText(settings.homeContent, { brand: name, count: places.length, ...codeVars });

  return (
    <>
      {/* ============ HERO ============ */}
      <div className="relative">
        <section data-season-end className="relative isolate flex h-[calc(100svh-108px)] max-h-[700px] min-h-[500px] flex-col md:max-h-[760px] items-center overflow-hidden bg-deep pt-[clamp(48px,7svh,64px)] md:pt-0 pb-[calc(clamp(26px,4.5vw,56px)+88px)] xl:h-[calc(100svh-128px)]">
          <div className="md:hidden"><HeroSlider slides={[...mobileHeroSlides, ...heroSlides(settings).filter((s) => !/slide-(11-beach-resort|13-tea-plantation)/.test(s.src))]} /></div>
          <div className="hidden md:block"><HeroSlider slides={heroSlides(settings)} /></div>
          <HeroWaves />
          <SeasonEffects />
          <LocalTime className="relative z-20 mb-[clamp(16px,3svh,28px)] mt-auto max-md:-translate-y-[clamp(8px,2svh,20px)] w-full shrink-0 md:mb-0 md:mt-10" />

          {/* left progress tick */}
          <div aria-hidden className="absolute left-[88px] top-[130px] hidden h-[250px] w-[3px] bg-gradient-to-b from-gold from-0% via-gold via-50% to-white/40 to-50% xl:block" />

          <div className="container-page relative z-10 mb-auto py-0 text-center text-white md:my-auto md:py-3">
            <p className="script-line mb-[clamp(4px,1.2svh,12px)] whitespace-nowrap text-[clamp(22px,min(7.4vw,7.5svh),48px)] text-gold md:text-[clamp(34px,min(5vw,7.5svh),66px)]">{t("heroWelcome")}</p>
            <h1 className="mx-auto max-w-[1280px] text-balance font-display text-[clamp(34px,min(10.4vw,10svh),58px)] font-extrabold md:text-[clamp(42px,min(6.2vw,11svh),100px)] uppercase leading-[0.95] tracking-tight text-white [text-shadow:0_2px_16px_rgba(0,0,0,0.35)]">
              {(() => {
                const m = settings.heroTitle.match(/^(.*?)[\s,]*(sri lanka)\W*$/i);
                return m && m[1] ? (
                  <>
                    {m[1]}
                    <br />
                    <span className="inline-block bg-[linear-gradient(90deg,#FFD43B_0%,#FF9A1F_35%,#FF5E7A_68%,#3EE0A0_100%)] bg-clip-text text-[1.22em] leading-[0.95] text-transparent [filter:drop-shadow(0_2px_10px_rgba(0,0,0,0.45))] [text-shadow:none]">{m[2]}</span>
                  </>
                ) : (
                  settings.heroTitle
                );
              })()}
            </h1>
            <p className="sr-only">{settings.heroSubtitle}</p>
            <div className="mt-[clamp(18px,3.4svh,34px)] flex flex-wrap justify-center gap-4">
              <PillButton href="/contact" variant="crimson">{t("heroButton")}</PillButton>
            </div>
            <ul className="mt-[clamp(14px,2.6svh,22px)] flex items-center justify-center gap-3 md:mt-4 lg:hidden">
              {socials.map(({ href, label, Icon }) => (
                <li key={label}>
                  <a href={href!} target="_blank" rel="noopener noreferrer" aria-label={label} className="grid h-11 w-11 place-items-center md:h-9 md:w-9 rounded-full bg-white text-ink shadow-md transition hover:bg-gold">
                    <Icon className="h-[22px] w-[22px] md:h-[18px] md:w-[18px]" />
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
        <div className="container-page relative grid max-w-[1330px] items-center gap-12 lg:grid-cols-[1fr_1.05fr]">
          <div className="relative aspect-square overflow-hidden rounded-3xl">
            <SmartImage src={customPhotos(settings.sitePhotos).homeAboutLarge ?? "/images/hero/section-2.jpeg"} alt="Sri Lanka, it's time to explore: beaches, wildlife, hill country trains and adventures" sizes="(min-width:1024px) 50vw, 90vw" />
          </div>

          <div>
            <p className="script-line text-[38px] text-ocean sm:text-[50px]">{t("aboutScript")}</p>
            <h2 className="max-w-xl font-display text-[clamp(34px,4.6vw,64px)] font-extrabold uppercase leading-[0.95] tracking-tight text-ink">
              {t("aboutTitle")} <span className="block text-sunset">{name}</span>
            </h2>
            <div className="mt-7 flex gap-6">
              <span className="w-1 shrink-0 bg-gradient-to-b from-sunset from-35% to-sunset/20 to-35%" aria-hidden />
              <p className="text-[15px] leading-7 text-ink">{aboutLead}</p>
            </div>
            <div className="mt-7 space-y-5 text-[14px] leading-7 text-slate-500">
              {aboutRest.slice(0, 2).map((p, i) => <p key={i}>{p}</p>)}
            </div>
            <div className="mt-8"><PillButton href="/about" variant="green">{t("aboutButton")}</PillButton></div>
          </div>
        </div>
      </section>

      {/* ============ EXPLORE CARDS + PHOTO ============ */}
      <section className="relative overflow-hidden bg-mist pt-20">
        <Watermark text={t("exploreWatermark")} className="top-0 text-sunset/[0.07]" />
        <div className="relative z-10 pb-16">
          <ExploreNavigationCards t={t} images={(["exploreCardPackages", "exploreCardDestinations", "exploreCardExperiences"] as const).map((k) => sitePhoto(settings, k))} />
        </div>

        {/* wide photo, fading in from the white above */}
        <div className="relative -mt-4 h-[clamp(260px,47vw,720px)]">
          <SmartImage src={sitePhoto(settings, "homeMiddle")} alt="Elephants beside safari jeeps in Yala National Park" sizes="100vw" />
          <div aria-hidden className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-mist to-transparent" />
        </div>
      </section>

      {/* ============ TRAVEL BY THEME ============ */}
      <section className="relative overflow-hidden bg-deep py-20 text-white">
        <Watermark text={t("themesWatermark")} className="top-6 text-white/[0.07]" />
        <div className="container-page relative max-w-[1330px]">
          <Heading script={tp("themesScript")} title={tp("themesTitle")} accent={tp("themesAccent")} dark>
            {tp("themesText")}
          </Heading>
          <ul className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
            {themes.map((t) => (
              <li key={t}>
                <Link href={`/destinations?theme=${t}`} className="group relative block h-[300px] overflow-hidden rounded-2xl border-2 border-white/30 transition hover:-translate-y-2 hover:border-gold">
                  <SmartImage src={sitePhoto(settings, `theme${t}`)} alt="" sizes="(min-width:1024px) 16vw, 50vw" className="transition duration-700 group-hover:scale-110" />
                  <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                  <span className="absolute inset-x-0 bottom-8 text-center">
                    <span className="block font-display text-2xl font-extrabold uppercase">{t}</span>
                    <span className="text-xs text-gold">{places.filter((p) => p.themes.includes(t)).length} places</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ============ FEATURED DESTINATIONS ============ */}
      <section className="relative overflow-hidden pb-24 pt-20">
        <Watermark text={t("featuredWatermark")} className="top-6 text-ocean/[0.08]" />
        <div className="container-page relative">
          <Heading script={t("featuredScript")} title={t("featuredTitle")} accent={t("featuredAccent")} stacked />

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
                      <span>{t("featuredLabel")}</span>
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
            <PillButton href="/destinations" variant="green">{t("featuredButton")}</PillButton>
          </div>
        </div>
      </section>

      {/* ============ SRI LANKA MAP ============ */}
      <section id="map" className="relative scroll-mt-10 overflow-x-clip bg-white pb-20 pt-20">
        <Watermark text={t("mapWatermark")} className="top-6 text-ocean/[0.08]" />
        <div className="container-page relative">
          <Heading script={t("mapScript")} title={t("mapTitle")} accent={t("mapAccent")}>
            {t("mapText")}
          </Heading>
        </div>
        {/* wider than the page container: the map has a lot of detail */}
        <div className="relative mt-12 px-4 sm:px-6">
          <SriLankaMap />
        </div>
      </section>

      {/* ============ ACTIVITIES ============ */}
      <section id="activities" className="relative scroll-mt-10 overflow-hidden bg-ocean pb-16 pt-24 text-white">
        <Watermark text={t("activitiesWatermark")} className="top-6 text-white/[0.09]" />
        <div className="container-page relative">
          <Heading script={t("activitiesScript")} title={t("activitiesTitle")} accent={t("activitiesAccent")} dark>
            {t("activitiesText")}
          </Heading>
        </div>
        <div className="relative mt-14 px-6 lg:pr-0 lg:pl-[calc((100vw-1330px)/2)]">
          <Carousel variant="activities" trackClassName="gap-8">
            {activities.map((a, i) => (
              <Link
                key={a.title}
                href={a.href}
                className="group relative block h-[478px] w-[78%] shrink-0 snap-start overflow-hidden rounded-2xl sm:w-[330px]"
              >
                <SmartImage src={sitePhoto(settings, `activity${i}` as SitePhotoKey)} alt={a.title} sizes="330px" className="transition duration-700 group-hover:scale-105" />
                <div className={cn("absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t to-transparent", a.tint)} />
                <span className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-white text-ink"><ArrowUpRight className="h-4 w-4" /></span>
                <h3 className="absolute bottom-6 left-5 right-5 font-display text-[24px] font-bold uppercase leading-tight text-white">{a.title}</h3>
              </Link>
            ))}
          </Carousel>
        </div>
      </section>

      {/* ============ FOOD ============ */}
      <section className="bg-mist py-20">
        <div className="container-page max-w-[1330px]">
          <Heading script={t("foodScript")} title={t("foodTitle")} accent={t("foodAccent")} />
          <PhotoTiles items={foods.slice(0, 4).map((f, i) => ({ ...f, image: sitePhoto(settings, `food${i}` as SitePhotoKey) }))} aspect="aspect-[4/3]" tabletRow />
          <div className="mt-10 flex justify-center"><PillButton href="/travel-guide" variant="green">{t("foodButton")}</PillButton></div>
        </div>
      </section>

      <BrochureBanner />

      {/* ============ GUEST REVIEWS ============ */}
      <section id="reviews" className="relative scroll-mt-10 overflow-hidden pt-20">
        <div className="container-page relative z-10 max-w-[1330px]">
          <Heading script={t("reviewsScript")} title={t("reviewsTitle")} accent={t("reviewsAccent")}>
            {t("reviewsText")}
          </Heading>

          {reviews.length === 0 ? (
            <p className="mx-auto mt-12 max-w-xl rounded-2xl bg-mist p-10 text-center text-slate-600">Be the first to share your TravelBeast story.</p>
          ) : (
            <div className="mt-12">
              <Carousel variant="reviews" trackClassName="gap-8">
                {reviews.map((r, i) => {
                  // The tick shows only when the admin has switched on "Verified traveller" for this review.
                  const verified = r.verified;
                  return (
                  <figure key={r.id} className="flex h-[620px] w-full shrink-0 snap-start flex-col rounded-2xl border border-slate-200 bg-white px-6 py-7 md:w-[calc((100%-32px)/2)] lg:w-[calc((100%-64px)/3)]">
                    <div className="flex h-9 items-center justify-end">
                      {r.sourceUrl && fromGoogle(r) ? (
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
                    {/* Fixed-height card: long reviews scroll inside this box instead of being cut off or stretching the card. */}
                    <div className="relative mt-4 flex min-h-0 flex-1 flex-col">
                      <blockquote
                        tabIndex={0}
                        className="review-scroll min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-contain whitespace-pre-line pb-6 pr-3 text-[16px] leading-7 text-slate-400 focus:outline-none"
                      >
                        {r.text}
                      </blockquote>
                      {/* Fade hint so phone users (whose scrollbars auto-hide) can see there is more text. */}
                      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-white to-transparent" />
                    </div>
                    <div className="shrink-0 pt-6">
                      {r.images[0] && (
                        <div className="relative aspect-[3/1] overflow-hidden rounded-xl">
                          <SmartImage src={r.images[0].url} alt={`Photo from ${r.customerName}'s trip`} sizes="400px" />
                        </div>
                      )}
                      <figcaption className="mt-5">
                        {r.avatarUrl && <img src={r.avatarUrl} alt="" loading="lazy" className="mb-3 h-14 w-14 rounded-full object-cover" />}
                        <p className="flex items-center gap-1.5 text-[20px] font-bold uppercase text-ink">
                          {r.customerName}
                          {verified && <img src="/images/icons/verified-tick.png" alt="Verified traveller" title="Verified traveller" className="h-5 w-5 shrink-0" />}
                        </p>
                        <p className="mt-1 flex justify-between gap-3 text-[13px]">
                          <span className="text-slate-400">{r.location || timeAgo(r.createdAt)}</span>
                          <img src="/images/brand/logo-travelbeast.png" alt={name} className="h-6 w-auto object-contain" />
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
          <SmartImage src={sitePhoto(settings, "homeBottom")} alt="A blue train crossing the Nine Arch Bridge in Ella" sizes="100vw" />
          <div aria-hidden className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white via-white/70 to-transparent" />
          <Watermark text={t("closingWatermark")} className="top-4 text-white/80" />
        </div>
      </section>
    </>
  );
}
