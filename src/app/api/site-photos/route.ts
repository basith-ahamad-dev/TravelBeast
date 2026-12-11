import { db } from "@/lib/db";
import { handle, parseBody, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { heroSlidesSchema, photoFocusSchema, sitePhotoSchema } from "@/lib/validation";
import { getSettings } from "@/lib/queries";
import { customHeroSlides, customPhotos, framablePhotos } from "@/data/site-photos";
import { focusMap } from "@/data/photo-focus";

// Admin: set or reset one site photo, save the home page slider list, or set where a photo's subject is
export const PUT = handle(async (req) => {
  await requireAdmin();
  const body = await parseBody(req, sitePhotoSchema.or(heroSlidesSchema).or(photoFocusSchema));
  const { sitePhotos } = await getSettings();
  const photos = customPhotos(sitePhotos);
  let slides = customHeroSlides(sitePhotos);
  const focus = focusMap(sitePhotos);
  if ("heroSlides" in body) slides = body.heroSlides;
  else if ("focus" in body) {
    if (body.focus.point) focus[body.focus.url] = body.focus.point;
    else delete focus[body.focus.url];
  } else if (body.url) photos[body.key] = body.url;
  else delete photos[body.key];

  const next: Record<string, unknown> = { ...photos, ...(slides.length && { heroSlides: slides }) };
  // forget points for photos no longer on the site, so a removed upload is not kept "in use"
  const inUse = framablePhotos(next);
  const kept = Object.fromEntries(Object.entries(focus).filter(([url]) => inUse.has(url)));
  if (Object.keys(kept).length) next.focus = kept;
  await db.websiteSettings.update({ where: { id: "main" }, data: { sitePhotos: next as object } });
  return ok({ ok: true });
});
