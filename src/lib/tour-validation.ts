import { z } from "zod";

const text = (max: number) => z.string().trim().max(max).default("");
const required = (max: number, label: string) => z.string().trim().min(1, `${label} is required`).max(max);
// uploads, https URLs, or photos that ship with the site
const image = z
  .string()
  .trim()
  .max(1000)
  .refine((u) => u === "" || /^https:\/\//.test(u) || /^\/(media|images|Tourist_Places)\/[A-Za-z0-9._/-]+$/.test(u), "Invalid image URL")
  .nullish()
  .transform((u) => u || null);
const list = z.array(z.string().trim().min(1).max(300)).max(40).default([]);
const int = (min: number, max: number) => z.coerce.number().int().min(min).max(max);
const optionId = z.string().trim().min(1).max(40);
const supplement = z.object({ id: optionId, label: required(80, "Option name"), perNight: int(0, 10000) });

export const tourSchema = z
  .object({
    title: required(120, "Title"),
    shortDescription: required(300, "Short description"),
    overview: text(8000),
    categoryId: required(40, "Category"),
    durationDays: int(1, 60),
    durationNights: int(0, 60),
    minTravellers: int(1, 50),
    maxTravellers: int(1, 50),
    accommodation: text(200),
    roomSharing: text(300),
    hotelInfo: text(2000),
    transport: text(200),
    mealPlan: text(200),
    tourType: text(100),
    startLocation: text(120),
    endLocation: text(120),
    languages: text(200),
    coverUrl: image,
    coverAlt: text(200),
    childPercent: int(0, 100),
    accommodationOptions: z.array(supplement).min(1, "Add at least one accommodation option").max(8),
    roomOptions: z.array(supplement).min(1, "Add at least one room option").max(8),
    extras: z
      .array(z.object({ id: optionId, label: required(100, "Extra name"), price: int(0, 100000), per: z.enum(["person", "group"]) }))
      .max(20)
      .default([]),
    pricingNotes: text(2000),
    popularity: int(0, 1000),
    published: z.boolean().default(false),
    pricing: z.array(z.object({ travellers: int(1, 50), pricePerPerson: int(1, 100000) })).min(1, "Add at least one price").max(20),
    destinationIds: z.array(z.string().max(40)).min(1, "Choose at least one destination").max(20),
    days: z
      .array(
        z.object({
          title: required(150, "Day title"),
          destination: text(120),
          activities: required(3000, "Activities"),
          distance: text(60),
          travelTime: text(60),
          overnight: text(120),
          meals: text(120),
          imageUrl: image,
        }),
      )
      .max(60)
      .default([]),
    inclusions: list,
    exclusions: list,
    images: z.array(z.object({ url: image, alt: z.string().max(200).nullish() })).max(30).default([]),
  })
  .refine((t) => t.maxTravellers >= t.minTravellers, { path: ["maxTravellers"], message: "Must be at least the minimum" })
  .refine((t) => new Set(t.pricing.map((p) => p.travellers)).size === t.pricing.length, { path: ["pricing"], message: "Each group size can only have one price" });
export type TourInput = z.infer<typeof tourSchema>;

export const placeSchema = z.object({
  name: required(100, "Name"),
  intro: required(500, "Introduction"),
  location: required(150, "Location"),
  lat: z.coerce.number().min(5.8, "Latitude must be inside Sri Lanka").max(10, "Latitude must be inside Sri Lanka"),
  lng: z.coerce.number().min(79.4, "Longitude must be inside Sri Lanka").max(82, "Longitude must be inside Sri Lanka"),
  imageUrl: image,
  imageAlt: text(200),
  attractions: list,
  activities: list,
});

export const enquirySchema = z
  .object({
    tourId: z.string().max(40).nullish(), // null = custom tour request
    name: required(100, "Full name"),
    email: z.string().trim().toLowerCase().email("Enter a valid email").max(200),
    whatsapp: z.string().trim().max(30).regex(/^\+[0-9][0-9\s()-]{6,}$/, "Start with + and your country code, e.g. +44 …"),
    adults: int(1, 50),
    children: int(0, 50),
    travelDate: z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/, "Choose a valid date").default(""),
    duration: text(80),
    accommodation: text(40),
    room: text(40),
    extras: z.array(z.string().max(40)).max(20).default([]),
    message: text(2000),
    website: z.string().max(0).optional(), // honeypot
  })
  .refine((e) => !e.travelDate || e.travelDate >= new Date(Date.now() - 86_400_000).toISOString().slice(0, 10), { path: ["travelDate"], message: "Choose a future date" })
  .refine((e) => e.tourId || e.message.length >= 10, { path: ["message"], message: "Tell us a little about the trip you would like" });
