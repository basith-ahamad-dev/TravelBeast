/**
 * Adds the "Extra Adventure" package (and any stops that don't exist yet). Does not touch other packages.
 * Run: npx tsx scripts/add-extra-adventure.ts   (safe to re-run)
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

const route = ["Kitulgala", "Laxapana", "Nuwara Eliya", "Horton Plains", "Ella", "Yala", "Udawalawe", "Hiriketiya", "Mirissa", "Galle", "Bentota", "Colombo"];

// Stops that may not exist yet (images can be added in Admin > Destinations).
const newPlaces = [
  { name: "Kitulgala", slug: "kitulgala", location: "Kegalle District", lat: 6.9889, lng: 80.4086, intro: "Sri Lanka's adventure hub on the Kelani River, known for white-water rafting, canyoning and rainforest walks.", attractions: ["Kelani River", "Belilena Cave", "Rainforest trails"], activities: ["White-water rafting", "Canyoning", "Jungle walks"] },
  { name: "Laxapana", slug: "laxapana", location: "Central Province", lat: 6.8997, lng: 80.4936, intro: "Home to the tall Laxapana Falls and a quiet stretch of the hill country close to Maskeliya.", attractions: ["Laxapana Falls", "Tea estates"], activities: ["Waterfall visit", "Scenic drive"] },
  { name: "Horton Plains", slug: "horton-plains", location: "Nuwara Eliya District", lat: 6.8021, lng: 80.8069, intro: "A high plateau national park with grassland, cloud forest, World's End and Baker's Falls.", attractions: ["World's End", "Baker's Falls", "Mini World's End"], activities: ["Hiking", "Birdwatching"] },
  { name: "Hiriketiya", slug: "hiriketiya", location: "Matara District", lat: 5.9731, lng: 80.6919, intro: "A horseshoe-shaped surf bay near Dikwella, with relaxed beach cafes and a laid-back feel.", attractions: ["Hiriketiya Bay", "Dikwella Beach"], activities: ["Surfing", "Swimming", "Beach cafes"] },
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

  await db.tourPackage.deleteMany({ where: { slug: "extra-adventure" } });
  await db.tourPackage.create({
    data: {
      title: "Extra Adventure",
      slug: "extra-adventure",
      shortDescription: "Ten days of rafting, hill country, safari and beaches: Kitulgala, Nuwara Eliya, Horton Plains, Ella, Yala, Hiriketiya, Mirissa, Galle, Bentota and Colombo.",
      categoryId: category.id,
      durationDays: 10,
      durationNights: 9,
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
      coverAlt: "Extra Adventure, Sri Lanka",
      published: true,
      accommodationOptions: [{ id: "standard", label: "Hotels / Guesthouse (3 Star Level)", perNight: 0 }],
      roomOptions: [{ id: "twin", label: "Twin or double sharing", perNight: 0 }],
      stops: { create: route.map((name, sortOrder) => ({ destinationId: id(name), sortOrder })) },
    },
  });
  console.log("Created Extra Adventure (no price set yet: add it in Admin > Packages).");
}

main().finally(() => db.$disconnect());
