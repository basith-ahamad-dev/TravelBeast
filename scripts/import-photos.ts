/**
 * Copies the photos an admin can change (under public/) into the database (Turso, or the local SQLite file)
 * and points existing records at them. Safe to re-run. Old addresses such as
 * /images/tours/TP-4.jpg keep working through the rewrites in next.config.mjs.
 */
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@libsql/client";

const FOLDERS = [
  "images/hero", "images/tours", "images/gallery", "images/places", "brochure/guests", "brochure/places",
];

// [table, address column, public id column]
const COLUMNS: [string, string, string?][] = [
  ["Destination", "coverUrl", "coverPublicId"],
  ["Package", "coverUrl", "coverPublicId"],
  ["PackageImage", "url", "publicId"],
  ["Review", "avatarUrl", "avatarPublicId"],
  ["ReviewImage", "url", "publicId"],
  ["GalleryImage", "url", "publicId"],
  ["WebsiteSettings", "logoUrl"],
  ["WebsiteSettings", "heroImageUrl"],
  ["TourDestination", "imageUrl"],
  ["TourPackage", "coverUrl"],
  ["TourItineraryDay", "imageUrl"],
  ["TourImage", "url"],
];

const url = process.env.TURSO_DATABASE_URL || process.env.DATABASE_URL || "file:./dev.db";
const client = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN || undefined });

/** /brochure/places/ella-1.jpg is stored as site-brochure-places-ella-1.jpg (must match next.config.mjs). */
function mediaName(file: string) {
  const ext = path.extname(file).slice(1).toLowerCase().replace("jpeg", "jpg");
  return `site-${file.slice(0, -path.extname(file).length).replaceAll("/", "-")}.${ext}`;
}

async function main() {
  let added = 0;
  let updated = 0;
  const have = new Set((await client.execute(`SELECT name FROM "MediaFile"`)).rows.map((r) => String(r.name)));
  for (const folder of FOLDERS) {
    const dir = path.join("public", folder);
    if (!fs.existsSync(dir)) continue;
    for (const entry of fs.readdirSync(dir)) {
      if (!/\.(jpe?g|png|webp)$/i.test(entry)) continue;
      const file = `${folder}/${entry}`;
      const name = mediaName(file);
      if (!/^[A-Za-z0-9-]+\.(jpg|png|webp)$/.test(name)) throw new Error(`Unsupported file name: ${file}`);
      if (!have.has(name)) {
        const data = fs.readFileSync(path.join("public", file));
        await client.execute({
          sql: `INSERT INTO "MediaFile" ("name", "data", "bytes") VALUES (?, ?, ?)`,
          args: [name, new Uint8Array(data), data.length],
        });
        added++;
      }
      const from = `/${file}`;
      const to = `/media/${name}`;
      for (const [table, column, idColumn] of COLUMNS) {
        const set = `"${column}" = ?` + (idColumn ? `, "${idColumn}" = ?` : "");
        const args = idColumn ? [to, `db:${name}`, from] : [to, from];
        updated += (await client.execute({ sql: `UPDATE "${table}" SET ${set} WHERE "${column}" = ?`, args })).rowsAffected;
      }
      await client.execute({
        sql: `UPDATE "WebsiteSettings" SET "sitePhotos" = replace("sitePhotos", ?, ?)`,
        args: [JSON.stringify(from), JSON.stringify(to)],
      });
    }
  }
  console.log(`${added} photos added, ${updated} records pointed at the database.`);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => client.close());
