import { randomBytes } from "node:crypto";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { slugify, toList } from "@/lib/utils";
import type { Extra, Option, PricingConfig, Tier } from "@/lib/tour-pricing";
import type { TourInput } from "@/lib/tour-validation";

export const tourInclude = {
  category: true,
  pricing: { orderBy: { travellers: "asc" } },
  stops: { orderBy: { sortOrder: "asc" }, include: { destination: true } },
  days: { orderBy: { dayNumber: "asc" } },
  inclusions: { orderBy: { sortOrder: "asc" } },
  exclusions: { orderBy: { sortOrder: "asc" } },
  images: { orderBy: { sortOrder: "asc" } },
} satisfies Prisma.TourPackageInclude;

export type TourFull = Prisma.TourPackageGetPayload<{ include: typeof tourInclude }>;

const asList = <T>(v: unknown) => (Array.isArray(v) ? (v as T[]) : []);

export function pricingConfig(t: {
  durationNights: number;
  minTravellers: number;
  maxTravellers: number;
  childPercent: number;
  pricing: Tier[];
  accommodationOptions: unknown;
  roomOptions: unknown;
  extras: unknown;
}): PricingConfig {
  return {
    nights: t.durationNights,
    minTravellers: t.minTravellers,
    maxTravellers: t.maxTravellers,
    childPercent: t.childPercent,
    tiers: t.pricing.map(({ travellers, pricePerPerson }) => ({ travellers, pricePerPerson })),
    accommodationOptions: asList<Option>(t.accommodationOptions),
    roomOptions: asList<Option>(t.roomOptions),
    extras: asList<Extra>(t.extras),
  };
}

export const stringList = toList;

export function listTours() {
  return db.tourPackage.findMany({
    where: { published: true },
    include: { ...tourInclude, _count: { select: { enquiries: true } } },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
}

export function getTour(slug: string) {
  return db.tourPackage.findFirst({
    where: { slug, published: true },
    include: { ...tourInclude, reviews: { where: { published: true }, include: { images: true }, orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] } },
  });
}

async function uniqueSlug(model: "tourPackage", base: string) {
  const root = slugify(base) || "tour";
  for (let i = 1; i < 50; i++) {
    const slug = i === 1 ? root : `${root}-${i}`;
    const found = await (db[model] as typeof db.tourPackage).findUnique({ where: { slug }, select: { id: true } });
    if (!found) return slug;
  }
  return `${root}-${Date.now()}`;
}

function parts(input: TourInput) {
  const { pricing, destinationIds, days, inclusions, exclusions, images, ...scalars } = input;
  return {
    scalars,
    relations: {
      pricing: { create: pricing },
      stops: { create: [...new Set(destinationIds)].map((destinationId, i) => ({ destinationId, sortOrder: i })) },
      days: { create: days.map((d, i) => ({ ...d, dayNumber: i + 1 })) },
      inclusions: { create: inclusions.map((text, i) => ({ text, sortOrder: i })) },
      exclusions: { create: exclusions.map((text, i) => ({ text, sortOrder: i })) },
      images: { create: images.flatMap((im, i) => (im.url ? [{ url: im.url, alt: im.alt ?? null, sortOrder: i }] : [])) },
    },
  };
}

export async function createTour(input: TourInput) {
  const { scalars, relations } = parts(input);
  const slug = await uniqueSlug("tourPackage", input.title);
  const last = await db.tourPackage.aggregate({ _max: { sortOrder: true } });
  return db.tourPackage.create({ data: { ...scalars, slug, sortOrder: (last._max.sortOrder ?? -1) + 1, ...relations } as unknown as Prisma.TourPackageUncheckedCreateInput });
}

/** The slug is kept on edit so published links and search results do not break. */
export function updateTour(id: string, input: TourInput) {
  const { scalars, relations } = parts(input);
  return db.$transaction(async (tx) => {
    const where = { tourId: id };
    await tx.packagePricing.deleteMany({ where });
    await tx.tourStop.deleteMany({ where });
    await tx.tourItineraryDay.deleteMany({ where });
    await tx.packageInclusion.deleteMany({ where });
    await tx.packageExclusion.deleteMany({ where });
    await tx.tourImage.deleteMany({ where });
    return tx.tourPackage.update({ where: { id }, data: { ...scalars, ...relations } as unknown as Prisma.TourPackageUncheckedUpdateInput });
  });
}

export function enquiryReference() {
  const day = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  return `TB-${day}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

/**
 * Every enquiry is stored for the admin inbox. An email alert is also sent when
 * RESEND_API_KEY, NOTIFY_EMAIL and NOTIFY_FROM are configured.
 */
export async function notifyAdmin(subject: string, body: string) {
  const { RESEND_API_KEY: key, NOTIFY_EMAIL: to, NOTIFY_FROM: from } = process.env;
  if (!key || !to || !from) return;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, subject, text: body }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("Enquiry email failed:", res.status);
  } catch (e) {
    console.error("Enquiry email failed:", e);
  }
}
