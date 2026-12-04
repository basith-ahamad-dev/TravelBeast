/** Loads the TravelBeast brochure into the database. Safe to re-run: nothing an admin has edited is overwritten. */
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaLibSQL } from "@prisma/adapter-libsql";
import { places, placePhoto } from "../src/data/places";

const db = new PrismaClient({
  adapter: new PrismaLibSQL({
    url: process.env.TURSO_DATABASE_URL || process.env.DATABASE_URL || "file:./dev.db",
    authToken: process.env.TURSO_AUTH_TOKEN || undefined,
  }),
});

// guest feedback printed in the brochure
const guests: [avatar: string, name: string, country: string, text: string][] = [
  ["giorgos", "Giorgos Tokatlidis", "Greece", "Amazing! Razan was always polite and very helpful with everything we needed!"],
  ["nikki", "Nikki Kaur", "Qatar", "Your service was excellent — warm, attentive, and made my trip even more special. Rashan has been an excellent host — he knows Sri Lanka very well. If you're not enjoying something, he always has another place for you to explore. He's also a very good photographer. His love for travel and exploration truly reflects in his work as a travel guide."],
  ["aboobacker", "Aboobacker Munawir", "India", "Didn't have to worry about anything. Everything was perfectly planned and arranged. The best guide, always helpful and supportive throughout the trip. Made our Sri Lanka experience truly memorable."],
  ["yianni", "Yianni", "Greece", "Very good, I was well impressed."],
  ["fahad", "Fahad Bin Farooq", "Qatar", "Only because of your help we could finish it before time. And it was a wonderful experience."],
  ["shiyam", "Shiyam Sheriff", "Qatar", "The trip was very well organized and executed by you irrespective of sudden change in plans. We highly appreciate your brotherly approach all along the trip. Insha allah will meet again in another trip for missed places."],
  ["rohan", "Rohan Singh", "India", "Wonderful time here in Lanka. Really enjoyed it and explored several new places. All thanks to Razan."],
  ["sanjay", "Sanjay", "Maldives", "Thank you very much. Appreciate your hospitality always."],
  ["akshay", "Akshay", "India", "Thanks for a memorable trip!"],
];

// placeholder reviews created by prisma/seed.ts; hidden (not deleted) once real feedback is in
const demoReviewers = ["Sarah M.", "Rohan P.", "Elena & Marco", "James T.", "Aisha K."];

async function main() {
  let added = 0;
  for (const [i, p] of places.entries()) {
    const existing = await db.destination.findUnique({ where: { slug: p.slug } });
    const dest =
      existing ??
      (await db.destination.create({
        data: {
          name: p.name, slug: p.slug, country: p.province, shortDescription: p.text, description: p.text,
          coverUrl: placePhoto(p.slug, 1), published: true, sortOrder: 100 + i,
        },
      }));
    if (!existing) added++;
    if (!(await db.galleryImage.count({ where: { destinationId: dest.id, url: { startsWith: "/brochure/" } } })))
      for (let n = 1; n <= p.photos; n++)
        await db.galleryImage.create({ data: { title: `${p.name} photo ${n}`, url: placePhoto(p.slug, n), destinationId: dest.id } });
  }

  // one province per place, so the province filter has no odd combined entry
  await db.destination.updateMany({ where: { slug: "yala", country: "Southern and Uva Provinces" }, data: { country: "Southern Province" } });

  const start = Date.now();
  for (const [i, [avatar, customerName, location, text]] of guests.entries()) {
    if (await db.review.findFirst({ where: { customerName, location } })) continue;
    await db.review.create({
      data: { customerName, location, text, rating: 5, published: true, avatarUrl: `/brochure/guests/${avatar}.jpg`, createdAt: new Date(start - i * 1000) },
    });
  }
  const hidden = await db.review.updateMany({ where: { customerName: { in: demoReviewers }, published: true }, data: { published: false } });

  // contact details from the brochure's back page, only where nothing has been set
  const s = await db.websiteSettings.upsert({ where: { id: "main" }, update: {}, create: { id: "main" } });
  await db.websiteSettings.update({
    where: { id: "main" },
    data: {
      phone: s.phone || "+94 76 767 8909",
      whatsapp: s.whatsapp || "+94767678909",
      email: s.email || "Arizona.Group@outlook.com",
    },
  });
  console.log(`Brochure loaded: ${added} new destinations, ${hidden.count} placeholder reviews hidden.`);
}

main().finally(() => db.$disconnect());
