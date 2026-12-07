/** Adds the guest photos in public/images/gallery to the Gallery. Safe to re-run: photos already listed are skipped. */
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaLibSQL } from "@prisma/adapter-libsql";

const db = new PrismaClient({
  adapter: new PrismaLibSQL({
    url: process.env.TURSO_DATABASE_URL || process.env.DATABASE_URL || "file:./dev.db",
    authToken: process.env.TURSO_AUTH_TOKEN || undefined,
  }),
});

const photos: [file: string, title: string][] = [
  ["guests-at-hotel-arrival", "Guests at their hotel on arrival"],
  ["mangrove-boat-ride", "Boat ride through the mangroves"],
  ["mirissa-beach-viewpoint", "Climbing down to the Mirissa beach"],
  ["strawberry-picking-hill-country", "Fresh strawberries in the hill country"],
  ["playing-in-the-waves", "Playing in the turquoise waves"],
  ["family-dinner-colombo", "Family dinner in Colombo"],
  ["galle-fort-lighthouse-family", "Family at the Galle Fort lighthouse"],
  ["sigiriya-sunset-family", "Family watching the sunset at Sigiriya"],
  ["buddhi-boat-safari-guests", "Guests at Buddhi Boat Safari"],
  ["airport-welcome-colombo", "Airport welcome in Colombo"],
  ["sri-lankan-dinner-guests", "Sri Lankan dinner with our guests"],
  ["ceylon-tea-tasting", "Ceylon tea tasting"],
  ["waterfall-adventure", "Waterfall adventure"],
];

async function main() {
  let added = 0;
  for (const [file, title] of photos) {
    const url = `/images/gallery/${file}.jpg`;
    if (await db.galleryImage.count({ where: { url } })) continue;
    await db.galleryImage.create({ data: { title, url } });
    added++;
  }
  console.log(`Gallery: ${added} added, ${photos.length - added} already there.`);
}

main().finally(() => db.$disconnect());
