"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, MessageCircle, Send } from "lucide-react";
import { quote, usd, type PricingConfig, type Selection } from "@/lib/tour-pricing";
import { formatDuration, whatsappLink } from "@/lib/utils";

type Tour = { id: string; title: string; days: number; nights: number; pricing: PricingConfig; notes: string };

const today = () => new Date().toISOString().slice(0, 10);

/** Price calculator + enquiry form for a tour. Without `tour` it is the custom tour request form. */
export function TourEnquiry({ tour, whatsapp }: { tour?: Tour; whatsapp?: string | null }) {
  const p = tour?.pricing;
  const [sel, setSel] = useState<Selection>({
    adults: Math.max(2, p?.minTravellers ?? 2),
    children: 0,
    accommodation: p?.accommodationOptions[0]?.id ?? "",
    room: p?.roomOptions[0]?.id ?? "",
    extras: [],
  });
  const [form, setForm] = useState({ name: "", email: "", whatsapp: "", travelDate: "", duration: "", message: "", website: "" });
  const [state, setState] = useState<"idle" | "sending" | "error">("idle");
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [reference, setReference] = useState("");

  const q = p ? quote(p, sel) : null;
  const standardDuration = tour ? formatDuration(tour.days, tour.nights) : "";
  const duration = form.duration || standardDuration;
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const count = (k: "adults" | "children", min: number) => (e: { target: { value: string } }) =>
    setSel((s) => ({ ...s, [k]: Math.min(50, Math.max(min, Math.floor(Number(e.target.value)) || min)) }));

  const wa = whatsappLink(
    whatsapp,
    [
      `Hello TravelBeast, I would like to enquire about ${tour ? `"${tour.title}"` : "a custom Sri Lanka tour"}.`,
      reference && `Enquiry reference: ${reference}`,
      form.name && `Name: ${form.name}`,
      duration && `Duration: ${duration}`,
      `Travellers: ${sel.adults} adult(s), ${sel.children} child(ren)`,
      `Preferred date: ${form.travelDate || "Flexible"}`,
      q && `Estimated price: ${q.onRequest !== null ? "On request" : `${usd(q.total)} total (${usd(q.perPerson)} per person)`}`,
      form.message && `Message: ${form.message}`,
    ]
      .filter(Boolean)
      .join("\n"),
  );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending"); setError(""); setFields({});
    try {
      const res = await fetch("/api/tour-enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, ...sel, duration, tourId: tour?.id ?? null }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFields(data.fields ?? {});
        setError(data.error ?? "Could not send your enquiry.");
        setState("error");
        return;
      }
      setReference(data.reference);
      setState("idle");
    } catch {
      setError("Network error. Please check your connection and try again.");
      setState("error");
    }
  }

  const err = (k: string) => fields[k] && <p className="mt-1 text-sm text-red-600">{fields[k]}</p>;
  const field = (id: keyof typeof form, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label className="label" htmlFor={`e-${id}`}>{label}</label>
      <input id={`e-${id}`} className="input" value={form[id]} onChange={set(id)} aria-invalid={!!fields[id]} {...props} />
      {err(id)}
    </div>
  );

  const travellers = (
    <div className="grid grid-cols-2 gap-4">
      <div>
        <label className="label" htmlFor="e-adults">Adults *</label>
        <input id="e-adults" type="number" min={1} max={50} className="input" value={sel.adults} onChange={count("adults", 1)} />
        {err("adults")}
      </div>
      <div>
        <label className="label" htmlFor="e-children">Children</label>
        <input id="e-children" type="number" min={0} max={50} className="input" value={sel.children} onChange={count("children", 0)} />
        {err("children")}
      </div>
    </div>
  );

  return (
    <div className={tour ? "grid items-start gap-8 lg:grid-cols-[1fr_1.15fr]" : "mx-auto max-w-2xl"}>
      {tour && p && q && (
        <section className="card min-w-0 p-5 sm:p-6" aria-labelledby="calc-title">
          <h3 id="calc-title" className="text-2xl">Group price calculator</h3>
          <div className="mt-4 space-y-4">
            {travellers}
            {field("travelDate", "Travel date", { type: "date", min: today() })}
            <div className="grid gap-4 sm:grid-cols-2">
              {([["room", "Room arrangement", p.roomOptions], ["accommodation", "Accommodation category", p.accommodationOptions]] as const).map(([key, label, options]) => (
                <div key={key} className="min-w-0">
                  <label className="label" htmlFor={`e-${key}`}>{label}</label>
                  <select id={`e-${key}`} className="input" value={sel[key]} onChange={(e) => setSel((s) => ({ ...s, [key]: e.target.value }))}>
                    {options.map((o) => <option key={o.id} value={o.id}>{o.label}{o.perNight ? ` (+${usd(o.perNight)} pp/night)` : ""}</option>)}
                  </select>
                </div>
              ))}
            </div>
            {p.extras.length > 0 && (
              <fieldset>
                <legend className="label">Optional activities</legend>
                {p.extras.map((x) => (
                  <label key={x.id} className="flex items-start gap-2 py-1 text-sm">
                    <input
                      type="checkbox"
                      className="mt-1 accent-ocean"
                      checked={sel.extras.includes(x.id)}
                      onChange={(e) => setSel((s) => ({ ...s, extras: e.target.checked ? [...s.extras, x.id] : s.extras.filter((i) => i !== x.id) }))}
                    />
                    <span>{x.label} <span className="text-slate-500">({usd(x.price)} per {x.per})</span></span>
                  </label>
                ))}
              </fieldset>
            )}
          </div>

          <div className="mt-5 rounded-2xl bg-mist p-5" aria-live="polite">
            {q.onRequest !== null ? (
              <p className="font-semibold text-deep">Price on request. <span className="font-normal text-ink">{q.onRequest}</span></p>
            ) : (
              <>
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div><p className="text-xs uppercase text-slate-500">Estimated total</p><p className="font-heading text-3xl font-bold text-deep">{usd(q.total)}</p></div>
                  <div className="text-right"><p className="text-xs uppercase text-slate-500">Average per person</p><p className="font-heading text-xl font-bold">{usd(q.perPerson)}</p></div>
                </div>
                <dl className="mt-4 space-y-1 border-t border-slate-200 pt-3 text-sm">
                  {[
                    ["Travellers", `${q.travellers} (group rate for ${q.tierTravellers})`],
                    ["Adult price", usd(q.adultPrice)],
                    ...(sel.children ? [["Child price", usd(q.childPrice)]] : []),
                    ["Accommodation", q.accommodation],
                    ["Rooms", q.room],
                    ...q.extras.map((x) => [x.label, usd(x.total)]),
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4"><dt className="text-slate-500">{k}</dt><dd className="text-right font-medium">{v}</dd></div>
                  ))}
                </dl>
              </>
            )}
          </div>
          <p className="mt-3 text-xs text-slate-500">This is an estimate. The final price is subject to confirmation. {tour.notes}</p>
        </section>
      )}

      <section className="card min-w-0 p-5 sm:p-6">
        {reference ? (
          <div className="py-6 text-center" role="status">
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
            <h3 className="mt-3 text-2xl">Enquiry received</h3>
            <p className="mt-2">Your reference is <strong className="font-mono">{reference}</strong>. Please keep it for your records.</p>
            <p className="mt-2 text-sm text-slate-600">This is not a confirmed booking. We will check availability and price, and your trip is confirmed only once our team approves it.</p>
            {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn mt-5 bg-[#25D366] text-white hover:bg-[#1ebe5a]"><MessageCircle className="h-4 w-4" /> Continue on WhatsApp</a>}
            <button type="button" className="mx-auto mt-3 block text-sm font-semibold text-ocean hover:text-deep hover:underline" onClick={() => setReference("")}>Send another enquiry</button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="space-y-4">
            <h3 className="text-2xl">{tour ? "Send a booking enquiry" : "Request a custom tour"}</h3>
            {tour && (
              <p className="rounded-xl bg-mist p-3 text-sm">
                <strong>{tour.title}</strong> · {sel.adults} adult(s), {sel.children} child(ren). Change group, date and options in the calculator.
              </p>
            )}
            {field("name", "Full name *", { autoComplete: "name", maxLength: 100 })}
            <div className="grid gap-4 sm:grid-cols-2">
              {field("email", "Email address *", { type: "email", autoComplete: "email" })}
              {field("whatsapp", "WhatsApp number *", { type: "tel", autoComplete: "tel", placeholder: "+44 7700 900000" })}
            </div>
            {!tour && <>{travellers}{field("travelDate", "Preferred travel date", { type: "date", min: today() })}</>}
            {tour ? (
              <div>
                <label className="label" htmlFor="e-duration">Preferred duration</label>
                <select id="e-duration" className="input" value={duration} onChange={set("duration")}>
                  <option value={standardDuration}>{standardDuration} (as listed)</option>
                  <option>A shorter trip</option>
                  <option>A longer trip</option>
                </select>
              </div>
            ) : (
              field("duration", "Preferred duration", { placeholder: "e.g. 8 days", maxLength: 80 })
            )}
            <div>
              <label className="label" htmlFor="e-message">{tour ? "Additional requirements" : "Tell us about your trip *"}</label>
              <textarea id="e-message" rows={4} maxLength={2000} className="input resize-y" value={form.message} onChange={set("message")} placeholder="Interests, dietary needs, room requests, places you would love to see…" />
              {err("message")}
            </div>
            <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden value={form.website} onChange={set("website")} />
            {state === "error" && (
              <p className="flex gap-2 rounded-2xl bg-red-50 p-3 text-sm text-red-700" role="alert"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{error}</p>
            )}
            <div className="flex flex-wrap gap-3">
              <button type="submit" className="btn-primary" disabled={state === "sending"}>
                {state === "sending" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} {state === "sending" ? "Sending…" : "Send Enquiry"}
              </button>
              {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-outline"><MessageCircle className="h-4 w-4" /> Ask on WhatsApp</a>}
            </div>
            <p className="text-xs text-slate-500">Sending an enquiry does not book or charge anything.</p>
          </form>
        )}
      </section>
    </div>
  );
}
