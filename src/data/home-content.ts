/**
 * Editable text of the home page sections. Admin > Settings stores only the values that were changed
 * (WebsiteSettings.homeContent); anything left empty falls back to the default here.
 * Use {brand} for the company name, {short} for its first word and {count} for a number where a default shows one.
 */
export type HomeField = { key: string; label: string; def: string; long?: boolean };
export type HomeGroup = { title: string; fields: HomeField[] };

export const homeGroups: HomeGroup[] = [
  {
    title: "Hero",
    fields: [
      { key: "heroWelcome", label: "Line above the heading", def: "Welcome to Travel Beast!" },
      { key: "heroButton", label: "Button", def: "Book Your Trip" },
    ],
  },
  {
    title: "Who we are",
    fields: [
      { key: "aboutScript", label: "Small heading", def: "Who We Are" },
      { key: "aboutTitle", label: "Title", def: "Explore adventure with" },
      { key: "aboutButton", label: "Button", def: "Read More About Us" },
    ],
  },
  {
    title: "Travel by theme",
    fields: [
      { key: "themesScript", label: "Small heading", def: "It's Time to Explore" },
      { key: "themesTitle", label: "Title", def: "The journey to" },
      { key: "themesAccent", label: "Highlighted word", def: "Sri Lanka" },
      { key: "themesText", label: "Text", def: "{count} places to discover across the island. Pick what moves you.", long: true },
    ],
  },
  {
    title: "Featured destinations",
    fields: [
      { key: "featuredScript", label: "Small heading", def: "Explore the Experience" },
      { key: "featuredTitle", label: "Title", def: "Featured destinations with" },
      { key: "featuredAccent", label: "Highlighted word", def: "{brand}" },
      { key: "featuredButton", label: "Button", def: "See All {count} Destinations" },
    ],
  },
  {
    title: "Sri Lanka map",
    fields: [
      { key: "mapScript", label: "Small heading", def: "Find Your Way" },
      { key: "mapTitle", label: "Title", def: "Explore" },
      { key: "mapAccent", label: "Highlighted word", def: "Sri Lanka" },
      { key: "mapText", label: "Text", def: "Hover over a pin, or tap it on your phone, to meet the island's must-see places and start planning your trip.", long: true },
    ],
  },
  {
    title: "Activities",
    fields: [
      { key: "activitiesScript", label: "Small heading", def: "Travel Your Way" },
      { key: "activitiesTitle", label: "Title", def: "Explore the" },
      { key: "activitiesAccent", label: "Highlighted word", def: "{short} activities" },
      { key: "activitiesText", label: "Text", def: "We are dedicated to providing you a quality travel experience with lots of fun and personal service. You will find a team that enjoys what they do.", long: true },
    ],
  },
  {
    title: "Famous foods",
    fields: [
      { key: "foodScript", label: "Small heading", def: "Taste the Island" },
      { key: "foodTitle", label: "Title", def: "Famous foods of" },
      { key: "foodAccent", label: "Highlighted word", def: "Sri Lanka" },
      { key: "foodButton", label: "Button", def: "Open Tour Advice" },
    ],
  },
  {
    title: "Guest reviews",
    fields: [
      { key: "reviewsScript", label: "Small heading", def: "Client Reviews" },
      { key: "reviewsTitle", label: "Title", def: "What our" },
      { key: "reviewsAccent", label: "Highlighted word", def: "guests say" },
      { key: "reviewsText", label: "Text", def: "Hear from travellers who have explored with us.", long: true },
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
export function homeText(stored: unknown, vars: { brand: string; count?: number }) {
  const custom = customHome(stored);
  return (key: string) => {
    const raw = custom[key] ?? fields.find((f) => f.key === key)?.def ?? "";
    return raw.replace(/\{brand\}/g, vars.brand).replace(/\{short\}/g, vars.brand.split(" ")[0]).replace(/\{count\}/g, String(vars.count ?? ""));
  };
}
