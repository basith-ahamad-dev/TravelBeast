/**
 * One-off: removes every existing tour package and adds the "Island Escape" package.
 * Run: npx tsx scripts/reset-packages.ts   (back up the database first)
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

const route = ["Colombo", "Galle", "Mirissa", "Ella", "Nuwara Eliya", "Kandy", "Sigiriya", "Negombo"];

async function main() {
  const removed = await db.tourPackage.deleteMany({});
  const legacy = await db.package.deleteMany({});
  console.log(`Removed ${removed.count} tour package(s) and ${legacy.count} older package(s).`);

  const category = await db.tourCategory.findUniqueOrThrow({ where: { slug: "island-tours" } });
  const places = await db.tourDestination.findMany({ where: { name: { in: route } } });
  const id = (name: string) => places.find((p) => p.name === name)!.id;
  const cover = places.find((p) => p.name === "Ella")!.imageUrl;

  await db.tourPackage.create({
    data: {
      title: "Island Escape",
      slug: "island-escape",
      shortDescription: "Seven days across the island: Colombo, Galle, Mirissa, Ella, Nuwara Eliya, Kandy, Sigiriya and Negombo.",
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
      coverAlt: "Island Escape, Sri Lanka",
      published: true,
      accommodationOptions: [{ id: "standard", label: "Hotels / Guesthouse (3 Star Level)", perNight: 0 }],
      roomOptions: [{ id: "twin", label: "Twin or double sharing", perNight: 0 }],
      stops: { create: route.map((name, sortOrder) => ({ destinationId: id(name), sortOrder })) },
    },
  });
  console.log("Created Island Escape (no price set yet: add it in Admin > Packages).");
}

main().finally(() => db.$disconnect());
