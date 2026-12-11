import { PageHeader } from "@/components/admin/PageHeader";
import { HeroSlidesManager } from "@/components/admin/HeroSlidesManager";
import { SitePhotosManager } from "@/components/admin/SitePhotosManager";
import { getSettings } from "@/lib/queries";
import { customHeroSlides, customPhotos, heroSlides } from "@/data/site-photos";
import { focusMap } from "@/data/photo-focus";

export default async function AdminSitePhotosPage() {
  const s = await getSettings();
  return (
    <>
      <PageHeader title="Site photos" subtitle="Replace the large photos on your website. Each upload saves immediately. Use wide landscape photos." />
      <HeroSlidesManager initial={heroSlides(s).map((p) => p.src)} isDefault={!customHeroSlides(s.sitePhotos).length} focus={focusMap(s.sitePhotos)} />
      <SitePhotosManager initial={customPhotos(s.sitePhotos)} focus={focusMap(s.sitePhotos)} />
    </>
  );
}
