import { serveSitePhoto } from "@/lib/media";

export async function GET(_req: Request, { params }: { params: Promise<{ folder: string; file: string }> }) {
  const { folder, file } = await params;
  return serveSitePhoto("images", folder, file, ["hero", "tours", "gallery", "places"]);
}
