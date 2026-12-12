import { Preloader } from "@/components/public/Preloader";
import { ScrollButton } from "@/components/public/ScrollButton";
import { CursorGlow } from "@/components/public/CursorGlow";
import { Navbar } from "@/components/public/Navbar";
import { isSeasonMode } from "@/data/season";
import { SeasonProvider } from "@/components/public/SeasonEffects";
import { Footer } from "@/components/public/Footer";
import { getSettings, listDestinations } from "@/lib/queries";
import { whatsappLink } from "@/lib/utils";
import { ReviewStars, WhatsApp } from "@/components/ui/BrandIcons";

// Google Form where clients submit their reviews.
const REVIEW_FORM_URL = "https://forms.gle/k1DDukPStebo4dHYA";

// Pages are cached so navigation is fast; admin edits refresh the cache at once (see handle() in lib/api.ts).
export const revalidate = 300;

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [settings, destinations] = await Promise.all([getSettings(), listDestinations()]);
  const season = isSeasonMode(settings.seasonMode) ? settings.seasonMode : "off";
  const wa = whatsappLink(settings.whatsapp, "Hello TravelBeast, I would like to know more about your packages.");
  return (
    <>
      <Preloader logoSrc={!settings.logoUrl || settings.logoUrl === "/images/brand/logo.jpg" ? "/images/brand/logo-full.png" : settings.logoUrl} />
      <Navbar logoUrl={settings.logoUrl} seasonMode={season} />
      <main className="public relative"><SeasonProvider mode={season}>{children}</SeasonProvider></main>
      <Footer s={settings} destinations={destinations} />
      <ScrollButton />
      <CursorGlow />
      {wa && (
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="wa-float fixed bottom-5 right-5 z-30 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-110"
        >
          <WhatsApp className="h-7 w-7" />
        </a>
      )}
      <a
        href={REVIEW_FORM_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Write a review"
        title="Write a review"
        className="review-float fixed bottom-5 left-5 z-30 grid h-14 w-14 place-items-center rounded-full bg-gold text-deep shadow-lg transition hover:scale-110"
      >
        <ReviewStars className="h-8 w-8" />
        <span aria-hidden className="review-pop pointer-events-none absolute bottom-full left-1/2 mb-3 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-3 py-1.5 text-sm font-bold text-deep shadow-lg">
          Review
        </span>
      </a>
    </>
  );
}
