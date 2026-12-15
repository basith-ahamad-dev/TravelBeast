/**
 * Uploads every photo in the database MediaFile table that is not on Cloudinary yet (photos no record points to,
 * for example old admin uploads). Adds files only: no database row is changed or deleted.
 *
 *   npm run db:cloudinary-extras            dry run: counts only
 *   npm run db:cloudinary-extras -- --apply uploads them
 *
 * Safe to re-run: photos already in the Cloudinary "travelbeast" folder are skipped.
 */
import "dotenv/config";
import { v2 as cloudinary } from "cloudinary";
import { createClient } from "@libsql/client";

const APPLY = process.argv.includes("--apply");

for (const k of ["CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"]) {
  if (!process.env[k]) {
    console.error(`${k} is empty in .env.`);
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

async function existingIds(): Promise<Set<string>> {
  const ids = new Set<string>();
  let cursor: string | undefined;
  do {
    const r = await cloudinary.api.resources({ type: "upload", prefix: "travelbeast/", max_results: 500, next_cursor: cursor });
    for (const x of r.resources) ids.add(x.public_id as string);
    cursor = r.next_cursor as string | undefined;
  } while (cursor);
  return ids;
}

async function main() {
  const have = await existingIds();
  const all = (await client.execute(`SELECT "name", "bytes" FROM "MediaFile" ORDER BY "name"`)).rows;
  const todo = all.filter((r) => {
    const name = String(r.name);
    return !have.has(`travelbeast/${name.replace(/\.[^.]+$/, "")}`);
  });
  const mb = todo.reduce((s, r) => s + Number(r.bytes), 0) / 1048576;
  console.log(`${all.length} photos in the database, ${have.size} already on Cloudinary, ${todo.length} to upload (${mb.toFixed(0)} MB).`);
  if (!APPLY) {
    console.log("Nothing was changed. To upload: npm run db:cloudinary-extras -- --apply");
    return;
  }

  let done = 0;
  const failed: string[] = [];
  const queue = [...todo];
  async function worker() {
    for (;;) {
      const r = queue.shift();
      if (!r) return;
      const file = String(r.name);
      const id = file.replace(/\.[^.]+$/, "");
      try {
        const row = (await client.execute({ sql: `SELECT "data" FROM "MediaFile" WHERE "name" = ?`, args: [file] })).rows[0];
        const buf = Buffer.from(row.data as ArrayBuffer);
        await new Promise((resolve, reject) => {
          cloudinary.uploader
            .upload_stream({ folder: "travelbeast", public_id: id, overwrite: false, resource_type: "image" }, (err, res) =>
              err || !res ? reject(err ?? new Error("Upload failed")) : resolve(res),
            )
            .end(buf);
        });
        done++;
        if (done % 25 === 0) console.log(`  ${done}/${todo.length} uploaded`);
      } catch (e) {
        failed.push(file);
        console.error(`  FAILED ${file}: ${e instanceof Error ? e.message : JSON.stringify(e)}`);
      }
    }
  }
  await Promise.all([worker(), worker(), worker()]);
  console.log(`\n${done} uploaded, ${failed.length} failed.`);
  if (failed.length) console.log("Run the command again to retry the failed ones.");
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => client.close());
