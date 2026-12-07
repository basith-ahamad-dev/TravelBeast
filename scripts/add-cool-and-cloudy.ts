/**
 * Adds the "Cool and Cloudy" package (and any stops that don't exist yet). Does not touch other packages.
 * Run: npx tsx scripts/add-cool-and-cloudy.ts   (safe to re-run)
 */
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaLibSQL } from "@prisma/adapter-libsql";

const db = new PrismaClient({
  adapter: new PrismaLibSQL({
    url: process.env.TURSO_DATABASE_URL || process.env.DATABASE_URL || "file:./dev.db",
    authToken: process.env.TURSO_AUTH_TOKEN || undefined,
  }),
});

const route = ["Maskeliya", "Nuwara Eliya", "Horton Plains", "Ohiya", "Haputale", "Ella"];

// Stops that may not exist yet (images can be added in Admin > Destinations).
const newPlaces = [
  { name: "Maskeliya", slug: "maskeliya", location: "Nuwara Eliya District", lat: 6.8333, lng: 80.5667, intro: "A tea-country town on the shores of the Maskeliya Reservoir, below the slopes of Adam's Peak.", attractions: ["Maskeliya Reservoir", "Castlereagh Lake", "Tea estates"], activities: ["Scenic drives", "Tea estate visits"] },
  { name: "Ohiya", slug: "ohiya", location: "Nuwara Eliya District", lat: 6.8333, lng: 80.8333, intro: "A quiet highland railway halt on the edge of Horton Plains, set among cool cloud forest and misty hills.", attractions: ["Ohiya railway station", "Cloud forest", "Horton Plains edge"], activities: ["Hiking", "Train views"] },
  { name: "Haputale", slug: "haputale", location: "Badulla District", lat: 6.7667, lng: 80.9667, intro: "A hill town on a ridge with sweeping views over the southern plains and tea estates.", attractions: ["Lipton's Seat", "Dambatenne Tea Factory", "Adisham Bungalow"], activities: ["Viewpoint visit", "Tea factory tour", "Walking"] },
];

async function main() {
  for (const p of newPlaces) {
    const exists = await db.tourDestination.findUnique({ where: { slug: p.slug } });
    if (!exists) await db.tourDestination.create({ data: p });
  }

  const category = await db.tourCategory.findUniqueOrThrow({ where: { slug: "island-tours" } });
  const places = await db.tourDestination.findMany({ where: { name: { in: route } } });
  const id = (name: string) => places.find((p) => p.name === name)!.id;
  const cover = places.find((p) => p.name === "Ella")!.imageUrl;

  await db.tourPackage.deleteMany({ where: { slug: "cool-and-cloudy" } });
  await db.tourPackage.create({
    data: {
      title: "Cool and Cloudy",
      slug: "cool-and-cloudy",
      shortDescription: "Seven days in the misty hill country: Maskeliya, Nuwara Eliya, Horton Plains, Ohiya, Haputale and Ella.",
      categoryId: category.id,
      durationDays: 7,
      durationNights: 6,
      minTravellers: 1,
      maxTravellers: 6,
      accommodation: "Hotels / Guesthouse (3 Star Level)",
      transport: "Semi-Luxury Private Vehicle",
      travelSupport: "Private Tour Advisor / Driver",
      startEnd: "Colombo • Airport Pickup-Drop",
      internet: "Unlimited Free Pocket Wi-Fi (no SIM required)",
      medical: "Basic Medical Care",
      other: "Parking and Highway Tickets",
      coverUrl: cover,
      coverAlt: "Cool and Cloudy, Sri Lanka",
      published: true,
      accommodationOptions: [{ id: "standard", label: "Hotels / Guesthouse (3 Star Level)", perNight: 0 }],
      roomOptions: [{ id: "twin", label: "Twin or double sharing", perNight: 0 }],
      stops: { create: route.map((name, sortOrder) => ({ destinationId: id(name), sortOrder })) },
    },
  });
  console.log("Created Cool and Cloudy (no price set yet: add it in Admin > Packages).");
}

main().finally(() => db.$disconnect());
