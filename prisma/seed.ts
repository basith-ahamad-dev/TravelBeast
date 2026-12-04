import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaLibSQL } from "@prisma/adapter-libsql";
import bcrypt from "bcryptjs";

const db = new PrismaClient({
  adapter: new PrismaLibSQL({
    url: process.env.TURSO_DATABASE_URL || process.env.DATABASE_URL || "file:./dev.db",
    authToken: process.env.TURSO_AUTH_TOKEN || undefined,
  }),
});
const destinations = [
  {
    name: "Sigiriya", slug: "sigiriya", country: "Central Province", featured: true, sortOrder: 1,
    shortDescription: "Climb the ancient Lion Rock fortress above the jungle.",
    description: "Climb the ancient rock fortress, past frescoes and the Lion's Paws, for sweeping views of the jungle. It is the natural base for exploring Sri Lanka's Cultural Triangle.",
    cover: "/images/places/sigiriya.jpg",
  },
  {
    name: "Kandy", slug: "kandy", country: "Central Province", featured: true, sortOrder: 2,
    shortDescription: "Temple of the Tooth, lakeside walks and hill-country culture.",
    description: "Home of Sri Lanka's most sacred Buddhist temple, beside Kandy Lake in the hill-country capital.",
    cover: "/images/places/kandy.jpg",
  },
  {
    name: "Ella", slug: "ella", country: "Uva Province", featured: true, sortOrder: 3,
    shortDescription: "Nine Arch Bridge, tea estates and gentle mountain hikes.",
    description: "Watch the blue train cross the Nine Arch Bridge, surrounded by green hills and tea, and hike up Little Adam's Peak.",
    cover: "/images/places/ella.jpg",
  },
  {
    name: "Yala", slug: "yala", country: "Southern and Uva Provinces", featured: true, sortOrder: 4,
    shortDescription: "Safaris in search of leopards, elephants and peacocks.",
    description: "Safari through Sri Lanka's best-known national park for leopards, elephants and wild peacocks.",
    cover: "/images/places/yala.jpg",
  },
  {
    name: "Galle", slug: "galle", country: "Southern Province", featured: true, sortOrder: 5,
    shortDescription: "A UNESCO-listed Dutch fort above the ocean.",
    description: "A UNESCO-listed Dutch fort above the ocean, with a lighthouse, boutiques and cafés.",
    cover: "/images/places/galle.jpg",
  },
  {
    name: "Mirissa", slug: "mirissa", country: "Southern Province", featured: true, sortOrder: 6,
    shortDescription: "Golden beaches, surf breaks and whale watching.",
    description: "Golden beaches, surf breaks and whale watching, plus the famous Coconut Tree Hill.",
    cover: "/images/places/mirissa.jpg",
  },
];

const reviews = [
  { customerName: "Sarah M.", location: "London, UK", rating: 5, text: "From the first message to the final transfer everything was effortless. Our Sri Lanka itinerary was perfectly paced and the driver was wonderful." },
  { customerName: "Rohan P.", location: "Mumbai, India", rating: 5, text: "The south coast trip was worth every penny. The team answered every question quickly and the beach hotel was beyond what we hoped for." },
  { customerName: "Elena & Marco", location: "Milan, Italy", rating: 5, text: "Sri Lanka in ten days sounded impossible but TravelBeast made it relaxed and unforgettable. The safari was the highlight." },
  { customerName: "James T.", location: "Sydney, Australia", rating: 4, text: "Great value Sri Lanka trip. The whale watching was fantastic. Would book again for the family." },
  { customerName: "Aisha K.", location: "Dubai, UAE", rating: 5, text: "Friendly, professional and genuinely caring. They adjusted our plan when we asked and it all worked perfectly." },
];

async function main() {
  const email = (process.env.SEED_ADMIN_EMAIL || "admin@travelbeast.local").toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!password || password.length < 10) throw new Error("Set SEED_ADMIN_PASSWORD (10+ chars) in .env");
  await db.adminUser.upsert({
    where: { email },
    update: {},
    create: { email, name: "Administrator", role: "SUPER_ADMIN", passwordHash: await bcrypt.hash(password, 12) },
  });

  await db.websiteSettings.upsert({
    where: { id: "main" },
    update: {},
    create: {
      id: "main",
      heroImageUrl: "/images/hero/Hero-Image.PNG",
      aboutText:
        "TravelBeast Tourism designs carefully planned journeys for travellers who want to experience the best of Sri Lanka without the stress. From first inquiry to final farewell, our team looks after the details so you can focus on the adventure.",
      heroTitle: "Discover Sri Lanka, One Adventure at a Time.",
      heroSubtitle: "TravelBeast Tourism crafts carefully planned journeys across Sri Lanka.",
      mission: "To make remarkable travel simple, affordable and personal for everyone, by crafting well-planned experiences backed by honest, professional support.",
      vision: "To be the most trusted name in Sri Lankan travel, known for memorable journeys and happy travellers who come back again.",
      footerText: "Carefully planned travel experiences across Sri Lanka.",
    },
  });

  const destIds: Record<string, string> = {};
  for (const d of destinations) {
    const { cover, ...rest } = d;
    const rec = await db.destination.upsert({
      where: { slug: d.slug },
      update: {},
      create: { ...rest, coverUrl: cover },
    });
    destIds[d.slug] = rec.id;
    const has = await db.galleryImage.count({ where: { destinationId: rec.id } });
    if (!has)
      await db.galleryImage.create({
        data: { title: `${d.name} landscape`, url: cover, destinationId: rec.id, featured: true },
      });
  }

  if ((await db.review.count()) === 0) {
    for (const [i, r] of reviews.entries())
      await db.review.create({
        data: {
          ...r, published: true,
          images: { create: [{ url: destinations[i % destinations.length].cover }] },
        },
      });
  }
  console.log(`Seed complete. Admin: ${email}`);
}

main().finally(() => db.$disconnect());
