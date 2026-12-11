// Custom next/image loader: keeps images off Vercel's image optimizer, whose free monthly
// quota ran out and made every <Image> fail with 402 OPTIMIZED_IMAGE_REQUEST_PAYMENT_REQUIRED.
// - Cloudinary photos are resized/compressed by Cloudinary itself (f_auto, q_auto, width).
// - Everything else (public/ files, /media/ database photos, Unsplash) is served as-is.
export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }): string {
  const marker = "/image/upload/";
  if (src.startsWith("https://res.cloudinary.com/") && src.includes(marker)) {
    const q = quality ? `q_${quality}` : "q_auto";
    return src.replace(marker, `${marker}f_auto,${q},c_limit,w_${width}/`);
  }
  if (src.startsWith("https://images.unsplash.com/")) {
    const url = new URL(src);
    url.searchParams.set("w", String(width));
    url.searchParams.set("q", String(quality ?? 75));
    url.searchParams.set("auto", "format");
    return url.toString();
  }
  return src;
}
