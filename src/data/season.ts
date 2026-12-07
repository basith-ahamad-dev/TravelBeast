/**
 * Seasonal header animation. These are decorative moods, not weather reports (Sri Lanka's monsoons differ by region).
 * "auto" picks the effect from the visitor's local calendar month; the admin can also force one or turn it off.
 */
export type SeasonEffect = "snow" | "sunshine" | "petals" | "rain" | "leaves";
export type SeasonMode = "auto" | "off" | SeasonEffect;

export const seasonModes: SeasonMode[] = ["auto", "off", "snow", "sunshine", "petals", "rain", "leaves"];

export const isSeasonMode = (v: unknown): v is SeasonMode => typeof v === "string" && (seasonModes as string[]).includes(v);

/** month: 0 = January */
export function effectForMonth(month: number): SeasonEffect {
  if (month === 11) return "snow";
  if (month <= 1) return "sunshine";
  if (month <= 3) return "petals";
  if (month <= 8) return "rain";
  return "leaves";
}

export const seasonInfo: Record<SeasonEffect, { label: string; months: string; text: string }> = {
  snow: { label: "Gentle snowfall", months: "December", text: "Soft white snowflakes drifting down." },
  sunshine: { label: "Golden sunshine", months: "January – February", text: "Warm golden particles floating up." },
  petals: { label: "Blossom petals", months: "March – April", text: "Pink and white petals falling." },
  rain: { label: "Tropical rain", months: "May – September", text: "Light, transparent rain streaks." },
  leaves: { label: "Autumn leaves", months: "October – November", text: "Green and golden leaves falling." },
};
