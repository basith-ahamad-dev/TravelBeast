import fs from "node:fs/promises";
import path from "node:path";
import { UPLOAD_DIR } from "@/lib/storage";
import { db } from "@/lib/db";

const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

// Serves uploaded photos from the database (or from local disk for older uploads).
export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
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
