import { PageHeader } from "@/components/admin/PageHeader";
import { SeasonManager } from "@/components/admin/SeasonManager";
import { getSettings } from "@/lib/queries";
import { isSeasonMode } from "@/data/season";

export default async function AdminSeasonPage() {
  const s = await getSettings();
  return (
    <>
      <PageHeader title="Seasonal animation" subtitle="A light decorative effect around the website header. It is a mood, not a weather forecast." />
      <SeasonManager initial={isSeasonMode(s.seasonMode) ? s.seasonMode : "auto"} />
    </>
  );
}
