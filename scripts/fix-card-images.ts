/**
 * Gives every destination a photo and every package its own cover (no repeats).
 * Photos come from public/brochure/places and public/images/tours, stored in MediaFile.
 * Safe to re-run. Run: npx tsx scripts/fix-card-images.ts
 */
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@libsql/client";

const client = createClient({
  url: process.env.TURSO_DATABASE_URL || process.env.DATABASE_URL || "file:./dev.db",
  authToken: process.env.TURSO_AUTH_TOKEN || undefined,
});

// destination name -> file under public/
const destinations: Record<string, string> = {
  "Kitulgala": "brochure/places/kitulgala-1.jpg",
  "Laxapana": "brochure/places/laxapana-1.jpg",
  "Horton Plains": "brochure/places/horton-plains-1.jpg",
  "Hiriketiya": "brochure/places/hiriketiya-1.jpg",
  "Maskeliya": "brochure/places/maskeliya-1.jpg",
  "Ohiya": "brochure/places/ohiya-1.jpg",
  "Haputale": "brochure/places/haputale-1.jpg",
  "Trincomalee": "brochure/places/trincomalee-1.jpg",
  "Hikkaduwa": "brochure/places/hikkaduwa-1.jpg",
  "Talpe": "brochure/places/talpe-1.jpg",
  "Weligama": "brochure/places/weligama-1.jpg",
  "Tangalle": "brochure/places/tangalle-1.jpg",
  "Arugam Bay": "brochure/places/arugam-bay-1.jpg",
  "Matale": "brochure/places/matale-1.jpg",
  "Anuradhapura": "brochure/places/anuradhapura-1.jpg",
  "Polonnaruwa": "brochure/places/habarana-1.jpg", // no Polonnaruwa photo supplied yet
};

// package slug -> one different photo each
const covers: Record<string, string> = {
  "island-escape": "images/tours/TP-12.jpg",
  "extra-adventure": "brochure/places/kitulgala-2.jpg",
  "cool-and-cloudy": "images/tours/TP-8.jpg",
  "classic-ceylon": "images/tours/TP-5.jpg",
  "sun-sea-sand": "images/tours/TP-9.jpg",
  "down-south-destiny": "brochure/places/weligama-2.jpg",
  "cross-country": "brochure/places/nine-arch-bridge-1.jpg",
  "cultural-and-spiritual": "images/tours/TP-4.jpg",
  "short-explore": "images/tours/TP-10.jpg",
  "heritage-and-historical": "brochure/places/anuradhapura-2.jpg",
};

const mediaName = (file: string) =>
  `site-${file.slice(0, -path.extname(file).length).replaceAll("/", "-")}.${path.extname(file).slice(1).toLowerCase()}`;

async function ensure(file: string) {
  const name = mediaName(file);
  const have = await client.execute({ sql: `SELECT 1 FROM "MediaFile" WHERE name = ?`, args: [name] });
  if (!have.rows.length) {
    const data = fs.readFileSync(path.join("public", file));
    await client.execute({ sql: `INSERT INTO "MediaFile" ("name","data","bytes") VALUES (?,?,?)`, args: [name, new Uint8Array(data), data.length] });
  }
  return `/media/${name}`;
}

async function main() {
  for (const [name, file] of Object.entries(destinations)) {
    const url = await ensure(file);
    const r = await client.execute({ sql: `UPDATE "TourDestination" SET "imageUrl"=?, "imageAlt"=? WHERE name=? AND "imageUrl" IS NULL`, args: [url, `${name}, Sri Lanka`, name] });
    console.log(`${name}: ${r.rowsAffected ? "photo added" : "already has one"}`);
  }
  for (const [slug, file] of Object.entries(covers)) {
    const url = await ensure(file);
    const r = await client.execute({ sql: `UPDATE "TourPackage" SET "coverUrl"=? WHERE slug=?`, args: [url, slug] });
    console.log(`${slug}: ${r.rowsAffected ? url : "not found"}`);
  }
}
main().catch((e) => { console.error(e); process.exit(1); }).finally(() => client.close());
