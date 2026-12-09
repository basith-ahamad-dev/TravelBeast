import { serveMedia } from "@/lib/media";

// Serves uploaded photos from the database (or from local disk for older uploads).
export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  return serveMedia((await params).file);
}
