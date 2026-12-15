/**
 * Moves photos that are stored in the database (/media/<name>) to Cloudinary and points every record at the
 * new address. Needs CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in .env.
 *
 *   npm run db:cloudinary            dry run: lists what would move, changes nothing
 *   npm run db:cloudinary -- --apply uploads the photos and updates the records
 *
 * Safe to re-run: records that already point to Cloudinary are skipped, uploads overwrite by name.
 * The copies in the MediaFile table are NOT deleted; remove them later from the admin Storage page
 * once the site looks right.
 */
import "dotenv/config";
import { v2 as cloudinary } from "cloudinary";
import { createClient } from "@libsql/client";

const APPLY = process.argv.includes("--apply");

// [table, address column, public id column]
const COLUMNS: [string, string, string?][] = [
  ["Destination", "coverUrl", "coverPublicId"],
  ["Package", "coverUrl", "coverPublicId"],
  ["PackageImage", "url", "publicId"],
  ["Review", "avatarUrl", "avatarPublicId"],
  ["ReviewImage", "url", "publicId"],
  ["GalleryImage", "url", "publicId"],
  ["WebsiteSettings", "logoUrl"],
  ["WebsiteSettings", "footerLogoUrl"],
  ["WebsiteSettings", "heroImageUrl"],
  ["TourPackage", "coverUrl"],
  ["TourItineraryDay", "imageUrl"],
  ["TourImage", "url"],
];

const MEDIA = /^\/media\/([A-Za-z0-9-]+)\.(jpg|png|webp)$/;

for (const k of ["CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"]) {
  if (!process.env[k]) {
    console.error(`${k} is empty in .env. Fill all three Cloudinary values first.`);
    process.exit(1);
  }
}
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

const url = process.env.TURSO_DATABASE_URL || process.env.DATABASE_URL || "file:./dev.db";
const client = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN || undefined });

type Uploaded = { url: string; publicId: string };

async function upload(name: string, ext: string): Promise<Uploaded> {
  const row = (await client.execute({ sql: `SELECT "data" FROM "MediaFile" WHERE "name" = ?`, args: [`${name}.${ext}`] })).rows[0];
  if (!row) throw new Error("not in the MediaFile table");
  const buf = Buffer.from(row.data as ArrayBuffer);
  const res = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        { folder: "travelbeast", public_id: name, overwrite: true, resource_type: "image" },
        (err, r) => (err || !r ? reject(err ?? new Error("Upload failed")) : resolve(r as never)),
      )
      .end(buf);
  });
  return { url: res.secure_url, publicId: res.public_id };
}

async function main() {
  const host = url.startsWith("file:") ? url : new URL(url.replace(/^libsql:/, "https:")).host;
  console.log(`${APPLY ? "APPLY" : "DRY RUN"} on database: ${host}\n`);

  // 1. Collect every distinct /media/ address in use.
  const names = new Map<string, string>(); // "name.ext" -> ext
  const counts = new Map<string, number>();
  for (const [table, column] of COLUMNS) {
    const rows = (await client.execute(`SELECT "${column}" AS v, COUNT(*) AS n FROM "${table}" WHERE "${column}" LIKE '/media/%' GROUP BY "${column}"`)).rows;
    for (const r of rows) {
      const m = MEDIA.exec(String(r.v));
      if (!m) continue;
      names.set(`${m[1]}.${m[2]}`, m[2]);
      counts.set(`${table}.${column}`, (counts.get(`${table}.${column}`) ?? 0) + Number(r.n));
    }
  }
  // site photo overrides live inside one JSON value
  const settings = (await client.execute(`SELECT "sitePhotos" FROM "WebsiteSettings"`)).rows;
  for (const r of settings) {
    for (const m of String(r.sitePhotos).matchAll(/\/media\/([A-Za-z0-9-]+)\.(jpg|png|webp)/g)) {
      names.set(`${m[1]}.${m[2]}`, m[2]);
      counts.set("WebsiteSettings.sitePhotos", (counts.get("WebsiteSettings.sitePhotos") ?? 0) + 1);
    }
  }

  console.log(`${names.size} different photos are still stored in the database:`);
  for (const [k, n] of counts) console.log(`  ${k}: ${n} record(s)`);
  if (!APPLY) {
    console.log(`\nNothing was changed. To move them: npm run db:cloudinary -- --apply`);
    return;
  }

  // 2. Upload each photo once, then point the records at it.
  let moved = 0;
  let records = 0;
  const failed: string[] = [];
  for (const [file, ext] of names) {
    const name = file.slice(0, -(ext.length + 1));
    const from = `/media/${file}`;
    try {
      const up = await upload(name, ext);
      for (const [table, column, idColumn] of COLUMNS) {
        const set = `"${column}" = ?` + (idColumn ? `, "${idColumn}" = ?` : "");
        const args = idColumn ? [up.url, up.publicId, from] : [up.url, from];
        records += (await client.execute({ sql: `UPDATE "${table}" SET ${set} WHERE "${column}" = ?`, args })).rowsAffected;
      }
      await client.execute({
        sql: `UPDATE "WebsiteSettings" SET "sitePhotos" = replace("sitePhotos", ?, ?)`,
        args: [JSON.stringify(from), JSON.stringify(up.url)],
      });
      moved++;
      console.log(`  moved ${file}`);
    } catch (e) {
      failed.push(file);
      console.error(`  FAILED ${file}: ${e instanceof Error ? e.message : e}`);
    }
  }
  console.log(`\n${moved} photos uploaded, ${records} records updated, ${failed.length} failed.`);
  if (failed.length) console.log("Failed photos keep working from the database. Run the command again to retry them.");
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => client.close());
