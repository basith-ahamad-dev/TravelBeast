import type { CSSProperties } from "react";

// Where the subject (a person, an animal, a landmark) sits in a photo, so cropping to a wide banner
// or a narrow phone keeps it in view. Keyed by file name; uploads and imported copies
// (e.g. /media/site-brochure-places-weligama-2.jpg) match on the end of the name.
// Class strings are written out in full so Tailwind can see them.
const focus: Record<string, string> = {
  // home slider photos uploaded in the admin (phones show only ~27% of the width)
  "07d2dc02-a72d-471f-8692-1ced644cd3c3.png": "object-[18%_50%] lg:object-center", // couple on the train
  "494c1955-2086-4c0c-8333-220e56da95e5.png": "object-[55%_50%] lg:object-center", // perahera elephant
  "46347fd4-88f7-4c6f-80e1-e92f41e3d3bc.png": "object-[65%_50%] lg:object-center", // surfer in the wave
  "71ead133-7aed-4dc6-86ea-ddf63ab4bb50.png": "object-[48%_50%] lg:object-center", // rafting crew
  "8b7c99d5-87bb-4a4d-9595-072a37f86153.png": "object-[55%_50%] lg:object-center", // bathing elephants

  // page banners: wide and short, so the height is what gets cropped
  "sunset-swing.jpg": "object-[52%_100%]", // the woman on the swing is at the very bottom
  "TP-4.jpg": "object-[50%_30%]", // Sigiriya rock near the top
  "yala.jpg": "object-[45%_55%]",
  "weligama-1.jpg": "object-[56%_30%]", // surfer's head near the top
  "weligama-2.jpg": "object-[55%_55%]",
  "arugam-bay-1.jpg": "object-[72%_65%]", // man sitting on the rock
  "arugam-bay-3.jpg": "object-[55%_30%]",
  "arugam-bay-6.jpg": "object-[50%_35%]",
};

/** Tailwind object-position classes for a known photo, or undefined to keep it centred. */
export function photoFocus(src?: string | null): string | undefined {
  const name = src?.split(/[?#]/)[0].split("/").pop();
  if (!name) return undefined;
  for (const [key, cls] of Object.entries(focus)) if (name === key || name.endsWith(`-${key}`)) return cls;
  return undefined;
}

/** Focus points the admin picked by clicking a photo: url -> "x y" in percent. Stored in settings.sitePhotos.focus. */
export type FocusMap = Record<string, string>;

export const FOCUS_POINT = /^(100|\d{1,2}) (100|\d{1,2})$/;

export function focusMap(sitePhotos: unknown): FocusMap {
  const raw = sitePhotos && typeof sitePhotos === "object" ? (sitePhotos as Record<string, unknown>).focus : null;
  const out: FocusMap = {};
  if (raw && typeof raw === "object")
    for (const [url, p] of Object.entries(raw)) if (typeof p === "string" && FOCUS_POINT.test(p)) out[url] = p;
  return out;
}

/** "65 30" -> "65% 30%" for object-position. */
export const focusPosition = (point: string) => point.split(" ").map((n) => `${n}%`).join(" ");

/**
 * How to frame a photo: the admin's focus point if one was picked (it wins on every screen size),
 * otherwise `fallback` or the built-in entry above.
 */
export function photoFrame(src: string | null | undefined, map?: FocusMap, fallback?: string): { className?: string; style?: CSSProperties } {
  const point = src ? map?.[src] : undefined;
  if (point) return { style: { objectPosition: focusPosition(point) } };
  return { className: fallback ?? photoFocus(src) };
}
