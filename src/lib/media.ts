import fs from "node:fs/promises";
import path from "node:path";
import { UPLOAD_DIR } from "@/lib/storage";
import { db } from "@/lib/db";

const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

/** Streams one stored photo (database first, then the local uploads folder). */
export async function serveMedia(file: string): Promise<Response> {
  if (!/^[A-Za-z0-9-]+\.(jpg|png|webp)$/.test(file)) return new Response("Not found", { status: 404 });
  try {
    const row = await db.mediaFile.findUnique({ where: { name: file }, select: { data: true } });
    const data = row?.data ?? (await fs.readFile(path.join(UPLOAD_DIR, file)));
    return new Response(new Blob([new Uint8Array(data)]).stream(), {
      headers: {
        "Content-Type": TYPES[file.split(".")[1]],
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}

/**
 * Old-style addresses such as /images/hero/slide-01.png or /brochure/places/ella-1.jpg.
 * The photos are not in git, so these are answered from the database (stored as site-<folder>-<name>).
 * Real files in public/ still win because Next serves them before any route.
 */
export function serveSitePhoto(root: "images" | "brochure", folder: string, file: string, allowed: string[]): Promise<Response> {
  if (!allowed.includes(folder)) return Promise.resolve(new Response("Not found", { status: 404 }));
  const m = /^(.+)\.(jpe?g|png|webp)$/i.exec(file);
  if (!m) return Promise.resolve(new Response("Not found", { status: 404 }));
  const ext = m[2].toLowerCase().replace("jpeg", "jpg");
  return serveMedia(`site-${root}-${folder}-${m[1]}.${ext}`);
}
