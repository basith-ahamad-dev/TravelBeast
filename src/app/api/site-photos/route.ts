import { db } from "@/lib/db";
import { handle, parseBody, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { heroSlidesSchema, sitePhotoSchema } from "@/lib/validation";
import { getSettings } from "@/lib/queries";
import { customHeroSlides, customPhotos } from "@/data/site-photos";

// Admin: set or reset one site photo, or save the home page slider list
export const PUT = handle(async (req) => {
  await requireAdmin();
  const body = await parseBody(req, sitePhotoSchema.or(heroSlidesSchema));
  const { sitePhotos } = await getSettings();
  const photos = customPhotos(sitePhotos);
  let slides = customHeroSlides(sitePhotos);
  if ("heroSlides" in body) slides = body.heroSlides;
  else if (body.url) photos[body.key] = body.url;
  else delete photos[body.key];
  await db.websiteSettings.update({ where: { id: "main" }, data: { sitePhotos: { ...photos, ...(slides.length && { heroSlides: slides }) } } });
  return ok({ ok: true });
});
