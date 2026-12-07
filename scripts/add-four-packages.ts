/**
 * Adds Cross Country, Cultural and Spiritual, Short Explore and Heritage and Historical
 * (plus Matale, Polonnaruwa, Anuradhapura if missing). Safe to re-run.
 * Run: npx tsx scripts/add-four-packages.ts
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

const newPlaces = [
  { name: "Matale", slug: "matale", location: "Central Province", lat: 7.4675, lng: 80.6234, intro: "A spice-garden town in the central hills, home to the Aluvihare Rock Temple and the Sri Muthumariamman Temple.", attractions: ["Aluvihare Rock Temple", "Spice gardens", "Sri Muthumariamman Temple"], activities: ["Spice garden tour", "Temple visit"] },
  { name: "Polonnaruwa", slug: "polonnaruwa", location: "North Central Province", lat: 7.9403, lng: 81.0188, intro: "Sri Lanka's medieval capital, with well-preserved ruins, rock-carved Buddhas and the vast Parakrama Samudra reservoir.", attractions: ["Gal Vihara", "Royal Palace ruins", "Parakrama Samudra"], activities: ["Cycling the ruins", "Sunset by the reservoir"] },
  { name: "Anuradhapura", slug: "anuradhapura", location: "North Central Province", lat: 8.3114, lng: 80.4037, intro: "The island's ancient capital and a sacred Buddhist city, with giant dagobas and the Sri Maha Bodhi tree.", attractions: ["Sri Maha Bodhi", "Ruwanwelisaya", "Jetavanaramaya"], activities: ["Temple visits", "Sacred city tour"] },
];

const common = {
  minTravellers: 1,
  maxTravellers: 6,
  accommodation: "Hotels / Guesthouse (3 Star Level)",
  transport: "Semi-Luxury Private Vehicle",
  travelSupport: "Private Tour Advisor / Driver",
  startEnd: "Colombo • Airport Pickup-Drop",
  internet: "Unlimited Free Pocket Wi-Fi (no SIM required)",
  medical: "Basic Medical Care",
  other: "Parking and Highway Tickets",
  published: true,
  accommodationOptions: [{ id: "standard", label: "Hotels / Guesthouse (3 Star Level)", perNight: 0 }],
  roomOptions: [{ id: "twin", label: "Twin or double sharing", perNight: 0 }],
};

const packages = [
  { title: "Cross Country", slug: "cross-country", days: 5, nights: 4, coverFrom: "Ella",
    route: ["Sigiriya", "Matale", "Kandy", "Nuwara Eliya", "Ella", "Negombo"],
    short: "Five days across the island: Sigiriya, Matale, Kandy, Nuwara Eliya and Ella, ending in Negombo." },
  { title: "Cultural and Spiritual", slug: "cultural-and-spiritual", days: 7, nights: 6, coverFrom: "Sigiriya",
    route: ["Trincomalee", "Sigiriya", "Dambulla", "Kandy", "Nuwara Eliya", "Negombo"],
    short: "Seven days of temples and heritage: Trincomalee, Sigiriya, Dambulla, Kandy and Nuwara Eliya, ending in Negombo." },
  { title: "Short Explore", slug: "short-explore", days: 4, nights: 3, coverFrom: "Ella",
    route: ["Nuwara Eliya", "Ella", "Mirissa", "Galle", "Colombo"],
    short: "Four days of highlights: Nuwara Eliya, Ella, Mirissa and Galle, ending in Colombo." },
  { title: "Heritage and Historical", slug: "heritage-and-historical", days: 8, nights: 7, coverFrom: "Sigiriya",
    route: ["Sigiriya", "Polonnaruwa", "Anuradhapura", "Kandy", "Nuwara Eliya", "Ella", "Galle", "Colombo"],
    short: "Eight days through ancient kingdoms and hill country: Sigiriya, Polonnaruwa, Anuradhapura, Kandy, Nuwara Eliya, Ella and Galle." },
];

async function main() {
  for (const p of newPlaces) {
    const exists = await db.tourDestination.findUnique({ where: { slug: p.slug } });
    if (!exists) await db.tourDestination.create({ data: p });
  }
  const category = await db.tourCategory.findUniqueOrThrow({ where: { slug: "island-tours" } });
  for (const pk of packages) {
    const places = await db.tourDestination.findMany({ where: { name: { in: pk.route } } });
    const id = (name: string) => places.find((p) => p.name === name)!.id;
    const cover = places.find((p) => p.name === pk.coverFrom)!.imageUrl;
    await db.tourPackage.deleteMany({ where: { slug: pk.slug } });
    await db.tourPackage.create({
      data: {
        ...common,
        title: pk.title, slug: pk.slug, shortDescription: pk.short, categoryId: category.id,
        durationDays: pk.days, durationNights: pk.nights,
        coverUrl: cover, coverAlt: `${pk.title}, Sri Lanka`,
        stops: { create: pk.route.map((name, sortOrder) => ({ destinationId: id(name), sortOrder })) },
      },
    });
    console.log(`Created ${pk.title}`);
  }
}
main().finally(() => db.$disconnect());
