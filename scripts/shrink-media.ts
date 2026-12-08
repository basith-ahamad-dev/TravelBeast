/**
 * Shrinks oversized photos stored in the MediaFile table (max 1920px wide, re-compressed, same name and type)
 * so the live site can serve and optimise them reliably. Dry run by default: pass --apply to write.
 */
import "dotenv/config";
import sharp from "sharp";
import { createClient } from "@libsql/client";

const apply = process.argv.includes("--apply");
const LIMIT = 700 * 1024;
const client = createClient({
  url: process.env.TURSO_DATABASE_URL || process.env.DATABASE_URL || "file:./dev.db",
  authToken: process.env.TURSO_AUTH_TOKEN || undefined,
});

async function main() {
  const list = await client.execute(`SELECT name, bytes FROM "MediaFile" WHERE bytes > ${LIMIT} ORDER BY bytes DESC`);
  let before = 0, after = 0;
  for (const r of list.rows) {
    const name = String(r.name);
    const row = await client.execute({ sql: `SELECT data FROM "MediaFile" WHERE name = ?`, args: [name] });
    const src = Buffer.from(row.rows[0].data as ArrayBuffer);
    let img = sharp(src, { failOn: "none" }).rotate().resize({ width: 1920, withoutEnlargement: true });
    if (name.endsWith(".png")) img = img.png({ palette: true, quality: 90, effort: 7, compressionLevel: 9 });
    else if (name.endsWith(".webp")) img = img.webp({ quality: 82 });
    else img = img.jpeg({ quality: 82, mozjpeg: true });
    const out = await img.toBuffer();
    if (out.length >= src.length) { console.log("skip", name, src.length); continue; }
    before += src.length; after += out.length;
    console.log(name, (src.length / 1024) | 0, "KB ->", (out.length / 1024) | 0, "KB");
    if (apply) await client.execute({ sql: `UPDATE "MediaFile" SET data = ?, bytes = ? WHERE name = ?`, args: [new Uint8Array(out), out.length, name] });
  }
  console.log(apply ? "APPLIED" : "DRY RUN", (before / 1048576).toFixed(1), "MB ->", (after / 1048576).toFixed(1), "MB");
}
main().then(() => process.exit(0));
