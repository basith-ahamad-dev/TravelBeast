/**
 * Adds Classic Ceylon, Sun-Sea-Sand and Down-South Destiny (and any stops that don't exist yet).
 * Does not touch other packages. Run: npx tsx scripts/add-three-packages.ts   (safe to re-run)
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
  { name: "Trincomalee", slug: "trincomalee", location: "Eastern Province", lat: 8.5874, lng: 81.2152, intro: "A natural harbour town on the east coast, known for calm beaches, Koneswaram Temple and whale watching.", attractions: ["Koneswaram Temple", "Nilaveli Beach", "Pigeon Island"], activities: ["Snorkelling", "Whale watching", "Beach time"] },
  { name: "Hikkaduwa", slug: "hikkaduwa", location: "Galle District", lat: 6.1395, lng: 80.1063, intro: "A lively beach town on the south-west coast, popular for surf, coral reefs and sea turtles.", attractions: ["Hikkaduwa Beach", "Coral reef", "Turtle hatchery"], activities: ["Surfing", "Snorkelling", "Glass-bottom boat"] },
  { name: "Talpe", slug: "talpe", location: "Galle District", lat: 6.0108, lng: 80.2078, intro: "A quiet stretch of southern coast with wide golden beaches and stilt fishermen nearby.", attractions: ["Talpe Beach", "Stilt fishing", "Koggala Lake"], activities: ["Swimming", "Beach walks"] },
  { name: "Weligama", slug: "weligama", location: "Matara District", lat: 5.9749, lng: 80.4296, intro: "A crescent bay town with gentle waves, ideal for learning to surf, and the old Taprobane island.", attractions: ["Weligama Bay", "Taprobane Island", "Kushtarajagala statue"], activities: ["Surf lessons", "Swimming", "Stilt fishing"] },
  { name: "Tangalle", slug: "tangalle", location: "Hambantota District", lat: 6.0235, lng: 80.7948, intro: "A relaxed south-coast town with secluded beaches, lagoons and a natural blowhole nearby.", attractions: ["Goyambokka Beach", "Hummanaya Blowhole", "Rekawa Beach"], activities: ["Beach time", "Turtle watching", "Lagoon visit"] },
  { name: "Arugam Bay", slug: "arugam-bay", location: "Ampara District", lat: 6.8403, lng: 81.8369, intro: "A laid-back surf village on the east coast with a famous point break and wild, open beaches.", attractions: ["Arugam Bay Beach", "Elephant Rock", "Kumana National Park"], activities: ["Surfing", "Safari", "Sunset viewpoints"] },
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
  { title: "Classic Ceylon", slug: "classic-ceylon", days: 7, nights: 6, coverFrom: "Ella",
    route: ["Colombo", "Galle", "Mirissa", "Ella", "Nuwara Eliya", "Kandy", "Sigiriya", "Dambulla"],
    short: "Seven days of Sri Lanka's classics: Colombo, Galle, Mirissa, Ella, Nuwara Eliya, Kandy, Sigiriya and Dambulla." },
  { title: "Sun-Sea-Sand", slug: "sun-sea-sand", days: 8, nights: 7, coverFrom: "Mirissa",
    route: ["Trincomalee", "Colombo", "Bentota", "Hikkaduwa", "Galle", "Unawatuna", "Talpe", "Weligama", "Mirissa", "Negombo"],
    short: "Eight days of beaches from east to south-west: Trincomalee, Bentota, Hikkaduwa, Galle, Unawatuna, Weligama, Mirissa and Negombo." },
  { title: "Down-South Destiny", slug: "down-south-destiny", days: 8, nights: 7, coverFrom: "Mirissa",
    route: ["Colombo", "Galle", "Hikkaduwa", "Weligama", "Mirissa", "Hiriketiya", "Tangalle", "Arugam Bay"],
    short: "Eight days down the south coast: Galle, Hikkaduwa, Weligama, Mirissa, Hiriketiya, Tangalle and on to Arugam Bay." },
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
