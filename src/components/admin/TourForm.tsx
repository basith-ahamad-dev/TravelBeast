"use client";

import { Select } from "@/components/ui/Select";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowDown, ArrowUp, Loader2 } from "lucide-react";
import { Plus, Save, Trash2 } from "@/components/admin/AdminIcons";
import { api } from "@/lib/client";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { Field, Notice, Switch } from "@/components/admin/ui";
import type { Extra, Option, Tier } from "@/lib/tour-pricing";

export type TourDay = {
  title: string; destination: string; activities: string; distance: string; travelTime: string;
  overnight: string; meals: string; imageUrl: string | null;
};

export type TourFormData = {
  id?: string;
  title: string; shortDescription: string; overview: string; categoryId: string;
  durationDays: number; durationNights: number; minTravellers: number; maxTravellers: number;
  accommodation: string; transport: string; travelSupport: string; startEnd: string; internet: string; medical: string; other: string;
  coverUrl: string | null; coverAlt: string; childPercent: number; pricingNotes: string; popularity: number; published: boolean;
  accommodationOptions: Option[]; roomOptions: Option[]; extras: Extra[]; pricing: Tier[];
  destinationIds: string[]; days: TourDay[]; inclusions: string[]; exclusions: string[];
  images: { url: string; alt?: string | null }[];
};

const emptyDay: TourDay = { title: "", destination: "", activities: "", distance: "", travelTime: "", overnight: "", meals: "", imageUrl: null };
const newId = () => Math.random().toString(36).slice(2, 10);
const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);

type TextKey = "title" | "accommodation" | "transport" | "travelSupport" | "startEnd" | "internet" | "medical" | "other" | "coverAlt";
type NumberKey = "durationDays" | "durationNights" | "minTravellers" | "maxTravellers" | "childPercent" | "popularity";

export function TourForm({
  initial,
  categories,
  places,
}: {
  initial: TourFormData;
  categories: { id: string; name: string }[];
  places: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [f, setF] = useState(initial);
  const [inclusions, setInclusions] = useState(initial.inclusions.join("\n"));
  const [exclusions, setExclusions] = useState(initial.exclusions.join("\n"));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = <K extends keyof TourFormData>(k: K, v: TourFormData[K]) => setF((p) => ({ ...p, [k]: v }));

  type ListKey = "pricing" | "accommodationOptions" | "roomOptions" | "extras" | "days";
  const patch = (key: ListKey, i: number, value: object) => setF((p) => ({ ...p, [key]: p[key].map((row, k) => (k === i ? { ...row, ...value } : row)) }));
  const add = (key: ListKey, row: object) => setF((p) => ({ ...p, [key]: [...p[key], row] }));
  const drop = (key: ListKey, i: number) => setF((p) => ({ ...p, [key]: p[key].filter((_, k) => k !== i) }));
  const move = <T,>(list: T[], i: number, d: number) => {
    const a = [...list];
    if (i + d < 0 || i + d >= a.length) return a;
    [a[i], a[i + d]] = [a[i + d], a[i]];
    return a;
  };

  async function save(ev: React.FormEvent) {
    ev.preventDefault();
    setBusy(true); setError("");
    const r = await api(f.id ? `/api/tours/${f.id}` : "/api/tours", f.id ? "PUT" : "POST", {
      ...f, id: undefined, inclusions: lines(inclusions), exclusions: lines(exclusions),
      pricing: f.pricing.filter((p) => p.pricePerPerson > 0), // price is optional: blank rows are dropped
    });
    if (!r.ok) {
      setBusy(false);
      setError([r.data.error ?? "Could not save", ...Object.entries(r.data.fields ?? {}).map(([k, v]) => `${k}: ${v}`)].join(" · "));
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    // full load: push + refresh together sometimes left the form on screen after saving
    window.location.assign("/admin/tours");
  }

  const text = (k: TextKey, label: string, hint?: string) => (
    <Field label={label} hint={hint}><input className="input" value={f[k]} onChange={(e) => set(k, e.target.value)} /></Field>
  );
  const num = (k: NumberKey, label: string, hint?: string) => (
    <Field label={label} hint={hint}><input type="number" min={0} className="input" value={f[k]} onChange={(e) => set(k, Number(e.target.value))} /></Field>
  );
  const remove = (onClick: () => void, label: string) => (
    <button type="button" onClick={onClick} aria-label={label} className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
  );
  const addButton = (onClick: () => void, label: string) => (
    <button type="button" className="btn-outline btn-sm" onClick={onClick}><Plus className="h-4 w-4" /> {label}</button>
  );

  return (
    <form onSubmit={save} className="space-y-4" noValidate>
      {error && <Notice kind="error">{error}</Notice>}

      <section className="card space-y-3 p-4">
        <h2 className="text-base">Basic details</h2>
        {text("title", "Package title *")}
        <Field label="Short description * (cards, hero and search results)">
          <textarea className="input" rows={2} maxLength={300} value={f.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} />
        </Field>
        <Field label="Overview"><textarea className="input" rows={5} value={f.overview} onChange={(e) => set("overview", e.target.value)} /></Field>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Category *">
            <Select className="input" value={f.categoryId} onChange={(e) => set("categoryId", e.target.value)}>
              <option value="">Select…</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </Field>
          {num("durationDays", "Days *")}
          {num("durationNights", "Nights *")}
          {num("minTravellers", "Minimum travellers *")}
          {num("maxTravellers", "Maximum travellers *")}
          {num("popularity", "Popularity rank", "Higher shows first under “Most popular”.")}
          {text("accommodation", "Accommodation", "e.g. Hotels / Guesthouse (3 Star Level)")}
          {text("transport", "Vehicle", "e.g. Semi-Luxury Private Vehicle")}
          {text("travelSupport", "Travel support", "e.g. Private Tour Advisor / Driver")}
          {text("startEnd", "Tour start and end", "One line, e.g. Colombo • Airport Pickup-Drop")}
          {text("internet", "Internet connection", "e.g. Unlimited Free Pocket Wi-Fi (no SIM required)")}
          {text("medical", "Medical", "e.g. Basic Medical Care")}
          {text("other", "Other", "e.g. Parking and Highway Tickets")}
        </div>
        <Switch checked={f.published} onChange={(v) => set("published", v)} label="Published" />
      </section>

      <section className="card space-y-3 p-4">
        <h2 className="text-base">Images</h2>
        <ImageUploader size="1600 × 1000 px (16:10 landscape)" label="Cover image" value={f.coverUrl ? [{ url: f.coverUrl }] : []} onChange={(v) => set("coverUrl", v[0]?.url ?? null)} />
        {text("coverAlt", "Cover image description (alt text)")}
        <ImageUploader size="1600 × 1000 px (16:10 landscape)" label="Gallery images" multiple max={12} value={f.images} onChange={(v) => set("images", v.map((i) => ({ url: i.url, alt: i.alt })))} />
      </section>

      <section className="card space-y-3 p-4">
        <h2 className="text-base">Destinations, in visiting order *</h2>
        <p className="text-xs text-slate-500">Every tour starts and ends in Colombo; the route map adds it automatically. You don’t need to add Colombo here.</p>
        <p className="rounded-xl border border-dashed border-ocean/40 px-3 py-2 text-sm font-medium text-ocean">Start: Colombo (airport pickup)</p>
        <ol className="space-y-2">
          {f.destinationIds.map((id, i) => (
            <li key={id} className="flex items-center gap-1 rounded-xl bg-mist px-3">
              <span className="flex-1 py-2 text-sm font-medium">{i + 1}. {places.find((p) => p.id === id)?.name}</span>
              <button type="button" aria-label="Move up" className="grid h-9 w-9 place-items-center" onClick={() => set("destinationIds", move(f.destinationIds, i, -1))}><ArrowUp className="h-4 w-4" /></button>
              <button type="button" aria-label="Move down" className="grid h-9 w-9 place-items-center" onClick={() => set("destinationIds", move(f.destinationIds, i, 1))}><ArrowDown className="h-4 w-4" /></button>
              {remove(() => set("destinationIds", f.destinationIds.filter((x) => x !== id)), "Remove destination")}
            </li>
          ))}
        </ol>
        <p className="rounded-xl border border-dashed border-ocean/40 px-3 py-2 text-sm font-medium text-ocean">End: Colombo (airport drop-off)</p>
        <Select className="input" aria-label="Add destination" value="" onChange={(e) => e.target.value && set("destinationIds", [...f.destinationIds, e.target.value])}>
          <option value="">Add a destination…</option>
          {places.filter((p) => !f.destinationIds.includes(p.id)).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </Select>
      </section>

      <section className="card space-y-3 p-4">
        <h2 className="text-base">Pricing (USD)</h2>
        <div className="space-y-2">
          <p className="label">Per-person price by group size (optional)</p>
          <p className="text-xs text-slate-500">Leave empty to show “price on request”. Rows with no price are ignored.</p>
          {f.pricing.map((t, i) => (
            <div key={i} className="flex gap-2">
              <input type="number" min={1} aria-label="Travellers" className="input" value={t.travellers} onChange={(e) => patch("pricing", i, { travellers: Number(e.target.value) })} />
              <input type="number" min={1} aria-label="Price per person" className="input" value={t.pricePerPerson} onChange={(e) => patch("pricing", i, { pricePerPerson: Number(e.target.value) })} />
              {remove(() => drop("pricing", i), "Remove price")}
            </div>
          ))}
          <p className="text-xs text-slate-500">Left: travellers. Right: USD per person. A group between two sizes pays the smaller group’s rate.</p>
          {addButton(() => add("pricing", { travellers: 2, pricePerPerson: 0 }), "Add price")}
        </div>
        {([["accommodationOptions", "Accommodation options *"], ["roomOptions", "Room options *"]] as const).map(([key, label]) => (
          <div key={key} className="space-y-2">
            <p className="label">{label} (extra USD per person per night)</p>
            {f[key].map((o, i) => (
              <div key={o.id} className="flex gap-2">
                <input className="input" aria-label="Option name" value={o.label} onChange={(e) => patch(key, i, { label: e.target.value })} />
                <input type="number" min={0} className="input !w-32" aria-label="Supplement" value={o.perNight} onChange={(e) => patch(key, i, { perNight: Number(e.target.value) })} />
                {remove(() => drop(key, i), "Remove option")}
              </div>
            ))}
            {addButton(() => add(key, { id: newId(), label: "", perNight: 0 }), "Add option")}
          </div>
        ))}
        <div className="space-y-2">
          <p className="label">Optional activities</p>
          {f.extras.map((x, i) => (
            <div key={x.id} className="flex flex-wrap gap-2 sm:flex-nowrap">
              <input className="input" aria-label="Activity" value={x.label} onChange={(e) => patch("extras", i, { label: e.target.value })} />
              <input type="number" min={0} className="input !w-32" aria-label="Price" value={x.price} onChange={(e) => patch("extras", i, { price: Number(e.target.value) })} />
              <Select className="input !w-36" aria-label="Charged per" value={x.per} onChange={(e) => patch("extras", i, { per: e.target.value })}>
                <option value="person">per person</option>
                <option value="group">per group</option>
              </Select>
              {remove(() => drop("extras", i), "Remove activity")}
            </div>
          ))}
          {addButton(() => add("extras", { id: newId(), label: "", price: 0, per: "person" }), "Add activity")}
        </div>
        {num("childPercent", "Child price (% of adult price)", "100 means children pay the adult price.")}
        <Field label="Pricing conditions"><textarea className="input" rows={3} value={f.pricingNotes} onChange={(e) => set("pricingNotes", e.target.value)} /></Field>
      </section>

      <section className="card space-y-3 p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base">Itinerary</h2>
          {addButton(() => add("days", emptyDay), "Add day")}
        </div>
        {f.days.map((d, i) => (
          <div key={i} className="space-y-2 rounded-xl border border-slate-200 p-3">
            <div className="flex items-center gap-1">
              <p className="flex-1 font-heading text-sm font-semibold text-ocean">Day {i + 1}</p>
              <button type="button" aria-label="Move day up" className="grid h-9 w-9 place-items-center" onClick={() => set("days", move(f.days, i, -1))}><ArrowUp className="h-4 w-4" /></button>
              <button type="button" aria-label="Move day down" className="grid h-9 w-9 place-items-center" onClick={() => set("days", move(f.days, i, 1))}><ArrowDown className="h-4 w-4" /></button>
              {remove(() => drop("days", i), "Remove day")}
            </div>
            <input className="input" placeholder="Day title *" aria-label="Day title" value={d.title} onChange={(e) => patch("days", i, { title: e.target.value })} />
            <textarea className="input" rows={3} placeholder="Activities *" aria-label="Activities" value={d.activities} onChange={(e) => patch("days", i, { activities: e.target.value })} />
            <div className="grid gap-3 sm:grid-cols-2">
              {([["destination", "Destination"], ["overnight", "Accommodation location"], ["meals", "Meals"], ["distance", "Distance (only if verified)"], ["travelTime", "Journey time (only if verified)"]] as const).map(([k, label]) => (
                <input key={k} className="input" placeholder={label} aria-label={label} value={d[k]} onChange={(e) => patch("days", i, { [k]: e.target.value })} />
              ))}
            </div>
            <ImageUploader size="1200 × 800 px (3:2 landscape)" label="Day image" value={d.imageUrl ? [{ url: d.imageUrl }] : []} onChange={(v) => patch("days", i, { imageUrl: v[0]?.url ?? null })} />
          </div>
        ))}
      </section>

      <section className="card grid gap-3 p-4 md:grid-cols-2">
        <Field label="Inclusions (one per line)"><textarea className="input" rows={9} value={inclusions} onChange={(e) => setInclusions(e.target.value)} /></Field>
        <Field label="Exclusions (one per line)"><textarea className="input" rows={9} value={exclusions} onChange={(e) => setExclusions(e.target.value)} /></Field>
      </section>

      <div className="sticky bottom-0 -mx-4 flex justify-end gap-3 border-t border-slate-200 bg-white/95 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6">
        <button type="button" className="btn btn-sm border border-slate-300" onClick={() => router.push("/admin/tours")}>Cancel</button>
        <button type="submit" disabled={busy} className="btn-primary btn-sm">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} {f.id ? "Save changes" : "Create package"}
        </button>
      </div>
    </form>
  );
}
