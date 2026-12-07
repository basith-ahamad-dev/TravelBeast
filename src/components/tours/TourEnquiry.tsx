"use client";

import { Select } from "@/components/ui/Select";
import { DatePicker } from "@/components/ui/DatePicker";
import { useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import type { Selection } from "@/lib/tour-pricing";
import { formatDuration, whatsappLink } from "@/lib/utils";
import { WhatsApp } from "@/components/ui/BrandIcons";

type Choice = { id: string; label: string };
type Tour = { id: string; title: string; days: number; nights: number; accommodationOptions: Choice[]; roomOptions: Choice[]; extras: Choice[] };

const today = () => new Date().toISOString().slice(0, 10);

/** Enquiry form for a tour. Without `tour` it is the custom tour request form. */
export function TourEnquiry({ tour, whatsapp, email, phone, compact }: { tour?: Tour; whatsapp?: string | null; email?: string | null; phone?: string | null; compact?: boolean }) {
  const [sel, setSel] = useState<Selection>({
    adults: 2,
    children: 0,
    accommodation: tour?.accommodationOptions[0]?.id ?? "",
    room: tour?.roomOptions[0]?.id ?? "",
    extras: [],
  });
  const [form, setForm] = useState({ name: "", email: "", whatsapp: "", travelDate: "", duration: "", message: "", website: "" });
  const [state, setState] = useState<"idle" | "sending" | "error">("idle");
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [reference, setReference] = useState("");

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

  const dateField = (label: string) => (
    <div>
      <label className="label" htmlFor="e-travelDate">{label}</label>
      <DatePicker id="e-travelDate" value={form.travelDate} min={today()} onChange={(v) => setForm((f) => ({ ...f, travelDate: v }))} aria-invalid={!!fields.travelDate} />
      {err("travelDate")}
    </div>
  );

  const travellers = (
    <div className={compact ? "grid grid-cols-2 gap-3" : "grid grid-cols-2 gap-4"}>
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

  const options = tour && (
    <>
      {dateField("Travel date")}
      <div className="grid gap-2.5 sm:grid-cols-2">
        {([["room", "Room arrangement", tour.roomOptions], ["accommodation", "Accommodation category", tour.accommodationOptions]] as const).map(([key, label, list]) => (
          <div key={key} className="min-w-0">
            <label className="label" htmlFor={`e-${key}`}>{label}</label>
            <Select id={`e-${key}`} className="input" value={sel[key]} onChange={(e) => setSel((s) => ({ ...s, [key]: e.target.value }))}>
              {list.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
            </Select>
          </div>
        ))}
      </div>
      {tour.extras.length > 0 && (
        <fieldset>
          <legend className="label">Optional activities</legend>
          {tour.extras.map((x) => (
            <label key={x.id} className="flex items-start gap-2 py-1 text-sm">
              <input
                type="checkbox"
                className="mt-1 accent-ocean"
                checked={sel.extras.includes(x.id)}
                onChange={(e) => setSel((s) => ({ ...s, extras: e.target.checked ? [...s.extras, x.id] : s.extras.filter((i) => i !== x.id) }))}
              />
              <span>{x.label}</span>
            </label>
          ))}
        </fieldset>
      )}
    </>
  );

  return (
    <div className={compact ? "mx-auto max-w-xl" : "mx-auto max-w-2xl"}>
      <section className={compact ? "card min-w-0 p-4" : "card min-w-0 p-4 sm:p-5"}>
        {reference ? (
          <div className="py-6 text-center" role="status">
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
            <h3 className="mt-3 text-2xl">Enquiry received</h3>
            <p className="mt-2">Your reference is <strong className="font-mono">{reference}</strong>. Please keep it for your records.</p>
            <p className="mt-2 text-sm text-slate-600">This is not a confirmed booking. We will check availability, and your trip is confirmed only once our team approves it.</p>
            {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn mt-5 bg-[#25D366] text-white hover:bg-[#1ebe5a]"><WhatsApp className="h-4 w-4" /> Continue on WhatsApp</a>}
            <button type="button" className="mx-auto mt-3 block text-sm font-semibold text-ocean hover:text-deep hover:underline" onClick={() => setReference("")}>Send another enquiry</button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className={compact ? "space-y-2.5" : "space-y-3"}>
            <h3 className={compact ? "pr-10 text-xl" : "text-2xl"}>{tour ? "Send a booking enquiry" : "Request a custom tour"}</h3>
            {field("name", "Full name *", { autoComplete: "name", maxLength: 100 })}
            <div className="grid gap-2.5 sm:grid-cols-2">
              {field("email", "Email address *", { type: "email", autoComplete: "email" })}
              {field("whatsapp", "WhatsApp number *", { type: "tel", autoComplete: "tel", placeholder: "+44 7700 900000" })}
            </div>
            {travellers}
            {options || dateField("Preferred travel date")}
            {tour ? (
              <div>
                <label className="label" htmlFor="e-duration">Preferred duration</label>
                <Select id="e-duration" className="input" value={duration} onChange={set("duration")}>
                  <option value={standardDuration}>{standardDuration} (as listed)</option>
                  <option>A shorter trip</option>
                  <option>A longer trip</option>
                </Select>
              </div>
            ) : (
              field("duration", "Preferred duration", { placeholder: "e.g. 8 days", maxLength: 80 })
            )}
            <div>
              <label className="label" htmlFor="e-message">{tour ? "Additional requirements" : "Tell us about your trip *"}</label>
              <textarea id="e-message" rows={2} maxLength={2000} className="input resize-y" value={form.message} onChange={set("message")} placeholder="Interests, dietary needs, room requests, places you would love to see…" />
              {err("message")}
            </div>
            <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden value={form.website} onChange={set("website")} />
            {state === "error" && (
              <p className="flex gap-2 rounded-2xl bg-red-50 p-3 text-sm text-red-700" role="alert"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{error}</p>
            )}
            <button type="submit" className="btn-primary w-full" disabled={state === "sending"}>
              {state === "sending" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} {state === "sending" ? "Sending…" : "Send Enquiry"}
            </button>
            <p className="text-center text-xs text-slate-500">Sending an enquiry does not book or charge anything.</p>
          </form>
        )}
      </section>
    </div>
  );
}
