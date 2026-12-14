import { focusMap, photoFrame } from "@/data/photo-focus";

// The fixed photos on the public site that an admin can replace. `fallback` is shown until one is uploaded.
export const sitePhotoSlots = [
  { key: "homeAboutLarge", size: "1200 × 1200 px (square)", group: "Home page", label: "Who we are: photo", fallback: "/images/hero/section-2.jpeg" },
  { key: "homeMiddle", size: "2000 × 850 px (wide landscape)", group: "Home page", label: "Wide photo in the middle", fallback: "/images/tours/TP-11.jpg" },
  { key: "brochureBackground", size: "2000 × 850 px (wide landscape)", group: "Home page", label: "Brochure banner background (also on Tour Advice)", fallback: "/brochure/banners/sunset-swing.jpg" },
  { key: "homeBottom", size: "2000 × 900 px (wide landscape)", group: "Home page", label: "Wide photo above the footer", fallback: "/images/tours/TP-12.jpg" },
  { key: "exploreCardPackages", size: "900 × 1100 px (tall portrait)", group: "Home: Find your next adventure cards", label: "Explore Tour Packages card", fallback: "/images/places/mirissa.jpg" },
  { key: "exploreCardDestinations", size: "900 × 1100 px (tall portrait)", group: "Home: Find your next adventure cards", label: "Discover Destinations card", fallback: "/images/places/sigiriya.jpg" },
  { key: "exploreCardExperiences", size: "900 × 1100 px (tall portrait)", group: "Home: Find your next adventure cards", label: "Unforgettable Experiences card", fallback: "/images/places/ella.jpg" },
  { key: "themeBeach", size: "600 × 900 px (tall portrait)", group: "Home: The journey to Sri Lanka", label: "Beach", fallback: "/brochure/places/mirissa-1.jpg" },
  { key: "themeMountain", size: "600 × 900 px (tall portrait)", group: "Home: The journey to Sri Lanka", label: "Mountain", fallback: "/brochure/places/maskeliya-1.jpg" },
  { key: "themeAdventure", size: "600 × 900 px (tall portrait)", group: "Home: The journey to Sri Lanka", label: "Adventure", fallback: "/brochure/places/kitulgala-1.jpg" },
  { key: "themeHeritage", size: "600 × 900 px (tall portrait)", group: "Home: The journey to Sri Lanka", label: "Heritage", fallback: "/brochure/places/sigiriya-1.jpg" },
  { key: "themeCulture", size: "600 × 900 px (tall portrait)", group: "Home: The journey to Sri Lanka", label: "Culture", fallback: "/brochure/places/kandy-1.jpg" },
  { key: "themeWildlife", size: "600 × 900 px (tall portrait)", group: "Home: The journey to Sri Lanka", label: "Wildlife", fallback: "/brochure/places/pinnawala-1.jpg" },
  { key: "activity0", size: "700 × 1000 px (tall portrait)", group: "Home: Explore the TravelBeast activities", label: "Beach & Island Escapes", fallback: "/images/places/mirissa.jpg" },
  { key: "activity1", size: "700 × 1000 px (tall portrait)", group: "Home: Explore the TravelBeast activities", label: "Wildlife Safaris", fallback: "/images/places/yala.jpg" },
  { key: "activity2", size: "700 × 1000 px (tall portrait)", group: "Home: Explore the TravelBeast activities", label: "Hiking & Trekking", fallback: "/images/places/ella.jpg" },
  { key: "activity3", size: "700 × 1000 px (tall portrait)", group: "Home: Explore the TravelBeast activities", label: "Cultural Tours", fallback: "/images/places/sigiriya.jpg" },
  { key: "activity4", size: "700 × 1000 px (tall portrait)", group: "Home: Explore the TravelBeast activities", label: "Water Adventures", fallback: "/images/places/galle.jpg" },
  { key: "activity5", size: "700 × 1000 px (tall portrait)", group: "Home: Explore the TravelBeast activities", label: "Honeymoon Getaways", fallback: "/images/places/nuwara-eliya.jpg" },
  { key: "food0", size: "800 × 600 px (landscape)", group: "Home: Famous foods of Sri Lanka", label: "Rice & Curry", fallback: "/brochure/food/rice-and-curry.jpg" },
  { key: "food1", size: "800 × 600 px (landscape)", group: "Home: Famous foods of Sri Lanka", label: "Egg Hopper", fallback: "/brochure/food/egg-hopper.jpg" },
  { key: "food2", size: "800 × 600 px (landscape)", group: "Home: Famous foods of Sri Lanka", label: "String Hoppers", fallback: "/brochure/food/string-hoppers.jpg" },
  { key: "food3", size: "800 × 600 px (landscape)", group: "Home: Famous foods of Sri Lanka", label: "Kottu Roti", fallback: "/brochure/food/kottu-roti.jpg" },
  { key: "bannerPackages", size: "1920 × 700 px (wide landscape)", group: "Page banners", label: "Packages", fallback: "/images/tours/TP-4.jpg" },
  { key: "bannerDestinations", size: "1920 × 700 px (wide landscape)", group: "Page banners", label: "Destinations", fallback: "/images/tours/TP-12.jpg" },
  { key: "bannerActivities", size: "1920 × 700 px (wide landscape)", group: "Page banners", label: "Activities", fallback: "/images/places/yala.jpg" },
  { key: "bannerGallery", size: "1920 × 700 px (wide landscape)", group: "Page banners", label: "Gallery", fallback: "/images/tours/TP-12.jpg" },
  { key: "bannerAbout", size: "1920 × 700 px (wide landscape)", group: "Page banners", label: "About", fallback: "/images/tours/TP-4.jpg" },
  { key: "bannerContact", size: "1920 × 700 px (wide landscape)", group: "Page banners", label: "Contact", fallback: "/images/tours/TP-9.jpg" },
  // these fall back to a committed photo, so the legal pages always have a banner
  { key: "bannerTerms", size: "1920 × 700 px (wide landscape)", group: "Page banners", label: "Terms & Conditions", fallback: "/brochure/banners/sunset-swing.jpg" },
  { key: "bannerPrivacy", size: "1920 × 700 px (wide landscape)", group: "Page banners", label: "Privacy Policy", fallback: "/images/tours/TP-7.jpg" },
] as const;

export type SitePhotoKey = (typeof sitePhotoSlots)[number]["key"];

export const HERO_MAX = 20;

// className keeps each photo's subject in view when a narrow screen crops the sides
const defaultHeroSlides = [
  { src: "/images/hero/slide-01-colombo.png", alt: "Colombo skyline and the Lotus Tower at sunset", className: "object-[75%_50%] lg:object-center" },
  { src: "/images/hero/slide-02-galle.png", alt: "Galle Fort lighthouse beside the sea at sunset", className: "object-[60%_50%] lg:object-center" },
  { src: "/images/hero/slide-03-nine-arch.png", alt: "A steam train crossing the Nine Arch Bridge among tea fields", className: "object-[50%_50%] lg:object-center" },
  { src: "/images/hero/slide-04-sigiriya.png", alt: "Sigiriya rock fortress above the forest at sunset", className: "object-[62%_50%] lg:object-center" },
  { src: "/images/hero/slide-05-elephant.png", alt: "An elephant on a rock overlooking forested hills at sunset", className: "object-[25%_50%] lg:object-center" },
  { src: "/images/hero/slide-06-beach.png", alt: "A sandbar beach with fishing boats and turquoise water", className: "object-[52%_50%] lg:object-center" },
  { src: "/images/hero/slide-07-kandy-heritage.png", alt: "A white colonial building in Kandy glowing at sunset", className: "object-[50%_50%] lg:object-center" },
  { src: "/images/hero/slide-08-white-water-rafting.png", alt: "A raft of adventurers running white water above the coast", className: "object-[20%_50%] lg:object-center" },
  { src: "/images/hero/slide-09-hill-country-sunset.png", alt: "A traveller on a rock watching the sun set over green hills", className: "object-[42%_50%] lg:object-center" },
  { src: "/images/hero/slide-10-waterfall-trek.png", alt: "A hiker looking at a jungle waterfall", className: "object-[78%_50%] lg:object-center" },
  { src: "/images/hero/slide-11-beach-resort.png", alt: "A rooftop infinity pool above the sea at sunset", className: "object-[40%_50%] lg:object-center" },
  { src: "/images/hero/slide-12-colombo-red-mosque.png", alt: "A couple walking past the Red Mosque in Colombo at sunset", className: "object-[60%_50%] lg:object-center" },
  { src: "/images/hero/slide-13-tea-plantation.png", alt: "Tea pickers working a hillside plantation at sunset", className: "object-[70%_50%] lg:object-center" },
];

/** Tall photos for phones (below the md breakpoint); larger screens use the list above. */
export const mobileHeroSlides = [
  { src: "/images/hero/mobile-01-beach-resort-sunset.png", alt: "A rooftop infinity pool above the sea at sunset", className: "object-center" },
  { src: "/images/hero/mobile-02-tea-picker.png", alt: "A tea picker working a hillside plantation at sunset", className: "object-center" },
];

const stored_ = (stored: unknown) => (stored && typeof stored === "object" ? (stored as Record<string, unknown>) : {});

/** The home page slider list the admin saved, or [] when the built-in photos are in use. */
export function customHeroSlides(stored: unknown): string[] {
  const { heroSlides, homeHero } = stored_(stored);
  if (Array.isArray(heroSlides)) return heroSlides.filter((u): u is string => typeof u === "string" && !!u);
  // a single top photo uploaded before the slider was editable stays first
  if (typeof homeHero === "string" && homeHero) return [homeHero, ...defaultHeroSlides.map((s) => s.src)];
  return [];
}

/** What the home page slider shows, in order. */
export function heroSlides(settings: { sitePhotos: unknown }): { src: string; alt: string; className?: string; style?: React.CSSProperties }[] {
  const custom = customHeroSlides(settings.sitePhotos);
  const focus = focusMap(settings.sitePhotos);
  // a focus point picked in the admin overrides the built-in framing
  return (custom.length ? custom : defaultHeroSlides.map((s) => s.src)).map((src, i) => {
    const builtIn = defaultHeroSlides.find((s) => s.src === src);
    return { src, alt: builtIn?.alt ?? `Sri Lanka travel photo ${i + 1}`, ...photoFrame(src, focus, builtIn?.className) };
  });
}

/** What phones show: the admin's list once one is saved, otherwise the tall photos replace their wide versions. */
export function phoneHeroSlides(settings: { sitePhotos: unknown }): ReturnType<typeof heroSlides> {
  const slides = heroSlides(settings);
  if (customHeroSlides(settings.sitePhotos).length) return slides;
  return [...mobileHeroSlides, ...slides.filter((s) => !/slide-(11-beach-resort|13-tea-plantation)/.test(s.src))];
}

/** The uploaded replacements only. */
export function customPhotos(stored: unknown): Partial<Record<SitePhotoKey, string>> {
  const out: Partial<Record<SitePhotoKey, string>> = {};
  if (stored && typeof stored === "object")
    for (const { key } of sitePhotoSlots) {
      const v = (stored as Record<string, unknown>)[key];
      if (typeof v === "string" && v) out[key] = v;
    }
  return out;
}

/** Every photo the site photos page can frame: the slider, the slots and their built-in fallbacks. */
export function framablePhotos(stored: unknown): Set<string> {
  return new Set([...customHeroSlides(stored), ...defaultHeroSlides.map((s) => s.src), ...Object.values(customPhotos(stored)), ...sitePhotoSlots.map((s) => s.fallback)]);
}

export function sitePhoto(settings: { sitePhotos: unknown }, key: SitePhotoKey): string {
  return customPhotos(settings.sitePhotos)[key] ?? sitePhotoSlots.find((s) => s.key === key)!.fallback;
}
