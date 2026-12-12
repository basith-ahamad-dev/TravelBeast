/**
 * Editable text of the home page sections. Admin > Settings stores only the values that were changed
 * (WebsiteSettings.homeContent); anything left empty falls back to the default here.
 * Use {brand} for the company name, {short} for its first word and {count} for a number where a default shows one.
 */
export type HomeField = { key: string; label: string; def: string; long?: boolean };
export type HomeGroup = { title: string; note: string; fields: HomeField[]; extra?: "hero" | "about" };

/** Listed in the order the sections appear on the home page. */
export const homeGroups: HomeGroup[] = [
  {
    title: "Hero (top of the page)",
    note: "The big photo slider at the very top.",
    extra: "hero",
    fields: [
      { key: "heroWelcome", label: "Line above the heading", def: "Welcome to Travel Beast!" },
      { key: "heroButton", label: "Button", def: "Book Your Trip" },
    ],
  },
  {
    title: "Who we are",
    note: "The photo and text block under the hero.",
    extra: "about",
    fields: [
      { key: "aboutScript", label: "Small heading", def: "Who We Are" },
      { key: "aboutTitle", label: "Title", def: "Explore adventure with" },
      { key: "aboutButton", label: "Button", def: "Read More About Us" },
    ],
  },
  {
    title: "Find your next adventure (3 cards)",
    note: "The light section with the three photo cards and the big faded word behind it.",
    fields: [
      { key: "exploreWatermark", label: "Big faded word behind the section", def: "Explore" },
      { key: "exploreScript", label: "Small heading", def: "Explore Sri Lanka" },
      { key: "exploreTitle", label: "Title", def: "Find Your Next" },
      { key: "exploreAccent", label: "Highlighted word", def: "Adventure" },
      { key: "exploreText", label: "Text", def: "From unforgettable destinations to exciting travel experiences, discover everything Sri Lanka has to offer.", long: true },
      { key: "card1Title", label: "Card 1 title", def: "Explore Tour Packages" },
      { key: "card1Text", label: "Card 1 text", def: "Discover carefully planned travel packages and find the perfect holiday for your journey.", long: true },
      { key: "card1Button", label: "Card 1 button", def: "Explore Packages" },
      { key: "card2Title", label: "Card 2 title", def: "Discover Destinations" },
      { key: "card2Text", label: "Card 2 text", def: "Explore Sri Lanka's breathtaking landscapes, historic landmarks, and tropical destinations.", long: true },
      { key: "card2Button", label: "Card 2 button", def: "Explore Destinations" },
      { key: "card3Title", label: "Card 3 title", def: "Unforgettable Experiences" },
      { key: "card3Text", label: "Card 3 text", def: "Experience exciting adventures, wildlife, nature, culture, and unforgettable moments.", long: true },
      { key: "card3Button", label: "Card 3 button", def: "Discover Experiences" },
    ],
  },
  {
    title: "Travel by theme",
    note: "The dark blue section with the theme photo tiles.",
    fields: [
      { key: "themesWatermark", label: "Big faded word behind the section", def: "Heaven" },
      { key: "themesScript", label: "Small heading", def: "It's Time to Explore" },
      { key: "themesTitle", label: "Title", def: "The journey to" },
      { key: "themesAccent", label: "Highlighted word", def: "Sri Lanka" },
      { key: "themesText", label: "Text", def: "{count} places to discover across the island. Pick what moves you.", long: true },
    ],
  },
  {
    title: "Featured destinations",
    note: "The grid of destination photos.",
    fields: [
      { key: "featuredWatermark", label: "Big faded word behind the section", def: "Destinations" },
      { key: "featuredScript", label: "Small heading", def: "Explore the Experience" },
      { key: "featuredTitle", label: "Title", def: "Featured destinations with" },
      { key: "featuredAccent", label: "Highlighted word", def: "{brand}" },
      { key: "featuredLabel", label: "Label on each photo", def: "Featured Trips" },
      { key: "featuredButton", label: "Button", def: "See All {count} Destinations" },
    ],
  },
  {
    title: "Sri Lanka map",
    note: "The interactive map with pins.",
    fields: [
      { key: "mapWatermark", label: "Big faded word behind the section", def: "Sri Lanka" },
      { key: "mapScript", label: "Small heading", def: "Find Your Way" },
      { key: "mapTitle", label: "Title", def: "Explore" },
      { key: "mapAccent", label: "Highlighted word", def: "Sri Lanka" },
      { key: "mapText", label: "Text", def: "Hover over a pin, or tap it on your phone, to meet the island's must-see places and start planning your trip.", long: true },
    ],
  },
  {
    title: "Activities",
    note: "The blue section with the sliding activity photos.",
    fields: [
      { key: "activitiesWatermark", label: "Big faded word behind the section", def: "Activities" },
      { key: "activitiesScript", label: "Small heading", def: "Travel Your Way" },
      { key: "activitiesTitle", label: "Title", def: "Explore the" },
      { key: "activitiesAccent", label: "Highlighted word", def: "{short} activities" },
      { key: "activitiesText", label: "Text", def: "We are dedicated to providing you a quality travel experience with lots of fun and personal service. You will find a team that enjoys what they do.", long: true },
    ],
  },
  {
    title: "Famous foods",
    note: "The four food photos.",
    fields: [
      { key: "foodScript", label: "Small heading", def: "Taste the Island" },
      { key: "foodTitle", label: "Title", def: "Famous foods of" },
      { key: "foodAccent", label: "Highlighted word", def: "Sri Lanka" },
      { key: "foodButton", label: "Button", def: "Open Tour Advice" },
    ],
  },
  {
    title: "Island brochure",
    note: "The banner with the 3D brochure, also shown on the Tour Advice page. Here {count} is the number of pages. Change its background photo in Site Photos.",
    fields: [
      { key: "brochureTitle", label: "Title", def: "Read our island brochure" },
      { key: "brochureText", label: "Text", def: "{count} pages of places, food, hotels and guest stories. Turn through it like a book, or take it with you.", long: true },
      { key: "brochureReadButton", label: "Read button", def: "Read the brochure" },
      { key: "brochureDownloadButton", label: "Download button", def: "Download PDF" },
    ],
  },
  {
    title: "Guest reviews",
    note: "The review cards, and the closing photo below them.",
    fields: [
      { key: "reviewsScript", label: "Small heading", def: "Client Reviews" },
      { key: "reviewsTitle", label: "Title", def: "What our" },
      { key: "reviewsAccent", label: "Highlighted word", def: "guests say" },
      { key: "reviewsText", label: "Text", def: "Hear from travellers who have explored with us.", long: true },
      { key: "closingWatermark", label: "Big word on the closing photo", def: "Adventures" },
    ],
  },
];

const fields = homeGroups.flatMap((g) => g.fields);
export const homeKeys = fields.map((f) => f.key);

/** Only the non-empty string overrides that belong to a known field. */
export function customHome(stored: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (stored && typeof stored === "object")
    for (const k of homeKeys) {
      const v = (stored as Record<string, unknown>)[k];
      if (typeof v === "string" && v.trim()) out[k] = v.trim();
    }
  return out;
}

/** Returns a getter for the home page text: the edited value, or the default, with placeholders filled in. */
export type HomeVars = {
  brand: string;
  count?: number;
  destinations?: number;
  places?: number;
  phone?: string | null;
  email?: string | null;
  whatsapp?: string | null;
  address?: string | null;
};

export function homeText(stored: unknown, vars: HomeVars) {
  const custom = customHome(stored);
  const map: Record<string, string> = {
    brand: vars.brand,
    short: vars.brand.split(" ")[0],
    count: String(vars.count ?? ""),
    destinations: String(vars.destinations ?? ""),
    places: String(vars.places ?? ""),
    phone: vars.phone ?? "",
    email: vars.email ?? "",
    whatsapp: vars.whatsapp ?? "",
    address: vars.address ?? "",
    year: String(new Date().getFullYear()),
  };
  return (key: string) => {
    const raw = custom[key] ?? fields.find((f) => f.key === key)?.def ?? "";
    return raw.replace(/\{(\w+)\}/g, (m, k: string) => (k in map ? map[k] : m));
  };
}
