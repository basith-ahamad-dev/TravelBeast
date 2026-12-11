import { z } from "zod";
import { HERO_MAX, sitePhotoSlots } from "@/data/site-photos";
import { FOCUS_POINT } from "@/data/photo-focus";

const text = (max: number) => z.string().trim().max(max);
const required = (max: number, label = "This field") =>
  z.string().trim().min(1, `${label} is required`).max(max, `Maximum ${max} characters`);

const imageUrl = z
  .string()
  .max(1000)
  // uploads, https URLs, or photos that ship with the site
  .refine((u) => /^https:\/\//.test(u) || /^\/(media|images|brochure)\/[A-Za-z0-9._/-]+$/.test(u), "Invalid image URL");

export const imageRef = z.object({
  url: imageUrl,
  publicId: z.string().max(300).nullish(),
  width: z.number().int().positive().nullish(),
  height: z.number().int().positive().nullish(),
  bytes: z.number().int().positive().nullish(),
  alt: text(200).nullish(),
});
export type ImageRef = z.infer<typeof imageRef>;

const stringList = z.array(z.string().trim().min(1).max(200)).max(40);

export const packageSchema = z.object({
  title: required(120, "Title"),
  shortDescription: required(300, "Short description"),
  description: text(10000).default(""),
  durationDays: z.coerce.number().int().min(1, "Min 1 day").max(90),
  durationNights: z.coerce.number().int().min(0).max(90),
  price: z.coerce.number().int().min(0, "Price must be 0 or more").max(10_000_000),
  currency: z.string().length(3).default("USD"),
  destinationId: required(40, "Destination"),
  included: stringList.default([]),
  excluded: stringList.default([]),
  importantInfo: text(5000).default(""),
  featured: z.boolean().default(false),
  published: z.boolean().default(false),
  cover: imageRef.nullish(),
  images: z.array(imageRef).max(30).default([]),
  itinerary: z
    .array(z.object({ title: required(150, "Day title"), description: required(3000, "Day description") }))
    .max(60)
    .default([]),
});
export type PackageInput = z.infer<typeof packageSchema>;

export const destinationSchema = z.object({
  name: required(100, "Name"),
  country: text(100).nullish(),
  distanceKm: z.number().int("Whole kilometres only").min(0, "0 or more").max(1000, "Maximum 1000").nullish(),
  lat: z.number().min(5.8, "Latitude must be inside Sri Lanka").max(10, "Latitude must be inside Sri Lanka").nullish(),
  lng: z.number().min(79.4, "Longitude must be inside Sri Lanka").max(82, "Longitude must be inside Sri Lanka").nullish(),
  shortDescription: required(300, "Short description"),
  description: text(10000).default(""),
  location: text(200).default(""),
  history: text(10000).default(""),
  bestTime: text(300).default(""),
  tips: text(2000).default(""),
  attractions: z.array(z.string().trim().min(1).max(200)).max(40).default([]),
  activities: z.array(z.string().trim().min(1).max(200)).max(40).default([]),
  published: z.boolean().default(true),
  featured: z.boolean().default(false),
  cover: imageRef.nullish(),
});

const googleUrl = /^https:\/\/((www\.|maps\.|search\.)?google\.[a-z.]{2,6}|maps\.app\.goo\.gl|goo\.gl|g\.page|g\.co)\//;

export const reviewSchema = z.object({
  source: z.enum(["SITE", "GOOGLE"]).default("SITE"),
  sourceUrl: text(1000).nullish(),
  verified: z.boolean().default(false),
  customerName: required(100, "Customer name"),
  location: text(100).nullish(),
  rating: z.coerce.number().int().min(1).max(5),
  text: required(2000, "Review text"),
  published: z.boolean().default(true),
  packageId: z.string().max(40).nullish(),
  tourId: z.string().max(40).nullish(),
  avatar: imageRef.nullish(),
  images: z.array(imageRef).max(10).default([]),
}).refine((r) => r.source !== "GOOGLE" || googleUrl.test(r.sourceUrl ?? ""), {
  path: ["sourceUrl"],
  message: "Paste the Google link to the original review (https://…)",
});

export const inquirySchema = z.object({
  name: required(100, "Name"),
  email: z.string().trim().toLowerCase().email("Enter a valid email").max(200),
  phone: text(40)
    .refine((v) => v === "" || /^[+()\-\s\d.]{6,40}$/.test(v), "Enter a valid phone number")
    .nullish(),
  message: required(3000, "Message"),
  packageId: z.string().max(40).nullish(),
  // optional trip details from the detailed contact form
  country: text(80).nullish(),
  travelDate: text(20).nullish(),
  durationDays: text(10).nullish(),
  adults: text(3).nullish(),
  children: text(3).nullish(),
  budget: text(60).nullish(),
  accommodation: text(60).nullish(),
  interests: z.array(text(40)).max(12).nullish(),
  website: z.string().max(0).optional(), // honeypot: must stay empty
});

export const inquiryStatusSchema = z.object({ status: z.enum(["PENDING", "CONTACTED", "CONFIRMED", "COMPLETED"]) });

export const galleryCreateSchema = z.object({
  images: z
    .array(imageRef.extend({ title: text(150).optional() }))
    .min(1)
    .max(20),
  destinationId: z.string().max(40).nullish(),
  packageId: z.string().max(40).nullish(),
});

export const galleryUpdateSchema = z.object({
  title: required(150, "Title"),
  description: text(500).nullish(),
  featured: z.boolean(),
  hidden: z.boolean().optional(),
  destinationId: z.string().max(40).nullish(),
  packageId: z.string().max(40).nullish(),
});

const optionalUrl = z
  .string()
  .trim()
  .max(300)
  .refine((v) => v === "" || /^https?:\/\//i.test(v), "Must start with http:// or https://")
  .nullish();

export const settingsSchema = z.object({
  companyName: required(100, "Company name"),
  email: z.string().trim().email().max(200).or(z.literal("")).nullish(),
  phone: text(40).nullish(),
  whatsapp: text(40).nullish(),
  address: text(300).nullish(),
  facebookUrl: optionalUrl,
  instagramUrl: optionalUrl,
  tiktokUrl: optionalUrl,
  youtubeUrl: optionalUrl,
  heroTitle: required(160, "Hero title"),
  heroSubtitle: required(400, "Hero subtitle"),
  heroImageUrl: imageUrl.or(z.literal("")).nullish(),
  logoUrl: imageUrl.or(z.literal("")).nullish(),
  footerLogoUrl: imageUrl.or(z.literal("")).nullish(),
  aboutText: text(5000).default(""),
  mission: text(1500).default(""),
  vision: text(1500).default(""),
  footerText: text(500).default(""),
  homeContent: z.record(z.string(), z.string().trim().max(600)).default({}),
});

// "" resets a photo to the built-in default
export const sitePhotoSchema = z.object({
  key: z.enum(sitePhotoSlots.map((s) => s.key)),
  url: imageUrl.or(z.literal("")),
});

// the whole home page slider in display order; [] restores the built-in photos
export const heroSlidesSchema = z.object({
  heroSlides: z
    .array(imageUrl)
    .max(HERO_MAX, `Maximum ${HERO_MAX} photos`)
    .refine((a) => new Set(a).size === a.length, "The same photo is listed twice"),
});

// where the subject of one site photo is, "x y" in percent; "" goes back to the default framing
export const photoFocusSchema = z.object({
  focus: z.object({ url: imageUrl, point: z.string().regex(FOCUS_POINT, "Invalid focus point").or(z.literal("")) }),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().min(1).max(200), // email or username
  password: z.string().min(1).max(200),
});
