/**
 * Group pricing for Sri Lanka tours. Pure functions shared by the on-page calculator
 * and the server, which recalculates every enquiry and never trusts a browser total.
 */
export type Option = { id: string; label: string; perNight: number }; // supplement per person per night
export type Extra = { id: string; label: string; price: number; per: "person" | "group" };
export type Tier = { travellers: number; pricePerPerson: number };

export type PricingConfig = {
  nights: number;
  minTravellers: number;
  maxTravellers: number;
  childPercent: number;
  tiers: Tier[];
  accommodationOptions: Option[];
  roomOptions: Option[];
  extras: Extra[];
};

export type Selection = { adults: number; children: number; accommodation: string; room: string; extras: string[] };

export type Quote = {
  travellers: number;
  accommodation: string;
  room: string;
  extras: { label: string; total: number }[];
} & ({ onRequest: string } | { onRequest: null; tierTravellers: number; adultPrice: number; childPrice: number; perPerson: number; total: number });

export function quote(c: PricingConfig, s: Selection): Quote {
  const travellers = s.adults + s.children;
  const acc = c.accommodationOptions.find((o) => o.id === s.accommodation) ?? c.accommodationOptions[0];
  const room = c.roomOptions.find((o) => o.id === s.room) ?? c.roomOptions[0];
  const chosen = c.extras.filter((e) => s.extras.includes(e.id));
  const extras = chosen.map((e) => ({ label: e.label, total: e.per === "person" ? e.price * travellers : e.price }));
  const base = { travellers, accommodation: acc?.label ?? "To be confirmed", room: room?.label ?? "To be confirmed", extras };

  const tiers = [...c.tiers].sort((a, b) => a.travellers - b.travellers);
  // the largest group rate the party actually qualifies for (3 people pay the 2-person rate)
  const tier = tiers.filter((t) => t.travellers <= travellers).pop();
  if (!tier && s.adults >= 1 && travellers >= c.minTravellers && travellers <= c.maxTravellers)
    return { ...base, onRequest: "Send an enquiry and we will quote a group of this size." };
  if (!tier || s.adults < 1 || travellers < c.minTravellers || travellers > c.maxTravellers)
    return { ...base, onRequest: `Online estimates cover ${c.minTravellers} to ${c.maxTravellers} travellers. Send an enquiry and we will quote your group.` };

  const supplement = ((acc?.perNight ?? 0) + (room?.perNight ?? 0)) * c.nights;
  const adultPrice = tier.pricePerPerson + supplement;
  const childPrice = Math.round((adultPrice * c.childPercent) / 100);
  const total = adultPrice * s.adults + childPrice * s.children + extras.reduce((n, e) => n + e.total, 0);
  return { ...base, onRequest: null, tierTravellers: tier.travellers, adultPrice, childPrice, perPerson: Math.round(total / travellers), total };
}

export const lowestTier = (tiers: Tier[]) => [...tiers].sort((a, b) => a.pricePerPerson - b.pricePerPerson)[0];

export const usd = (n: number) => `USD ${n.toLocaleString("en-US")}`;
