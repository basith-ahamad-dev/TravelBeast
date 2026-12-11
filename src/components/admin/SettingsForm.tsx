"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Save } from "@/components/admin/AdminIcons";
import { api } from "@/lib/client";
import { ImageUploader, type UploadedImage } from "@/components/admin/ImageUploader";
import { Field, Notice } from "@/components/admin/ui";
import { homeGroups } from "@/data/home-content";

const defaults: Record<string, string> = Object.fromEntries(homeGroups.flatMap((g) => g.fields.map((f) => [f.key, f.def])));

// shown in the preview while no custom logo is uploaded; never saved
const DEFAULT_HEADER_LOGO = "/images/brand/logo-full.png";
const DEFAULT_FOOTER_LOGO = "/images/brand/logo-footer-arizona.png";

export type SettingsData = {
  companyName: string; email: string; phone: string; whatsapp: string; address: string;
  facebookUrl: string; instagramUrl: string; tiktokUrl: string; youtubeUrl: string;
  heroTitle: string; heroSubtitle: string; logoUrl: string; footerLogoUrl: string;
  aboutText: string; mission: string; vision: string; footerText: string;
  homeContent: Record<string, string>;
};

export function SettingsForm({ initial }: { initial: SettingsData }) {
  const router = useRouter();
  const [s, setS] = useState<SettingsData>({ ...initial, homeContent: { ...defaults, ...initial.homeContent } });
  const [logo, setLogo] = useState<UploadedImage[]>(initial.logoUrl && initial.logoUrl !== "/images/brand/logo.jpg" ? [{ url: initial.logoUrl }] : []);
  const [footerLogo, setFooterLogo] = useState<UploadedImage[]>(initial.footerLogoUrl ? [{ url: initial.footerLogoUrl }] : []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState(false);
  const [fields, setFields] = useState<Record<string, string>>({});
  const set = (k: Exclude<keyof SettingsData, "homeContent">) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setS({ ...s, [k]: e.target.value });

  const setHome = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setS((cur) => ({ ...cur, homeContent: { ...cur.homeContent, [k]: e.target.value } }));

  async function save(ev: React.FormEvent) {
    ev.preventDefault();
    setBusy(true); setError(""); setFields({}); setOk(false);
    const r = await api("/api/settings", "PUT", { ...s, homeContent: Object.fromEntries(Object.entries(s.homeContent).filter(([k, v]) => v.trim() && v.trim() !== defaults[k])), logoUrl: logo[0]?.url ?? "", footerLogoUrl: footerLogo[0]?.url ?? "" });
    setBusy(false);
    if (!r.ok) { setError(r.data.error ?? "Could not save"); setFields(r.data.fields ?? {}); return; }
    setOk(true);
    router.refresh();
  }

  const text = (k: Exclude<keyof SettingsData, "homeContent">, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <Field label={label} error={fields[k]}><input className="input" value={s[k]} onChange={set(k)} {...props} /></Field>
  );

  return (
    <form onSubmit={save} className="space-y-6" noValidate>
      {error && <Notice kind="error">{error}</Notice>}
      {ok && <Notice kind="success">Settings saved. Changes are live on the website.</Notice>}

      <section className="card space-y-4 p-6">
        <h2 className="text-lg">Company contact information</h2>
        {text("companyName", "Company name *")}
        <div className="grid gap-4 md:grid-cols-2">
          <ImageUploader
            size="600 × 720 px (portrait, transparent PNG)"
            label="Header logo"
            value={logo.length ? logo : [{ url: DEFAULT_HEADER_LOGO }]}
            onChange={(v) => setLogo(v.filter((i) => i.url !== DEFAULT_HEADER_LOGO))}
            fit="contain"
            hint="Shown in the white header: 92 px tall on desktop, 68 px on mobile. Leave empty to use the default TravelBeast logo."
          />
          <ImageUploader
            size="800 × 345 px (wide, white logo on transparent PNG)"
            label="Footer logo"
            value={footerLogo.length ? footerLogo : [{ url: DEFAULT_FOOTER_LOGO }]}
            onChange={(v) => setFooterLogo(v.filter((i) => i.url !== DEFAULT_FOOTER_LOGO))}
            fit="contain"
            previewBg="bg-deep"
            hint="Shown on the dark blue footer: 256 px wide on desktop, 240 px on tablet, 200 px on mobile. Use a white or light logo. Leave empty to use the default TravelBeast by Arizona Group logo."
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {text("email", "Email", { type: "email" })}
          {text("phone", "Phone")}
          {text("whatsapp", "WhatsApp number (with country code)", { placeholder: "e.g. 94771234567" })}
          {text("address", "Address")}
        </div>
        <p className="text-xs text-slate-500">Only filled-in details are shown publicly.</p>
      </section>

      <section className="card space-y-4 p-6">
        <h2 className="text-lg">Social media links</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {text("facebookUrl", "Facebook URL", { placeholder: "https://facebook.com/…" })}
          {text("instagramUrl", "Instagram URL", { placeholder: "https://instagram.com/…" })}
          {text("tiktokUrl", "TikTok URL")}
          {text("youtubeUrl", "YouTube URL")}
        </div>
      </section>

      <section className="card space-y-4 p-6">
        <h2 className="text-lg">Footer & About page</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Mission"><textarea className="input" rows={3} value={s.mission} onChange={set("mission")} /></Field>
          <Field label="Vision"><textarea className="input" rows={3} value={s.vision} onChange={set("vision")} /></Field>
        </div>
        <Field label="Footer description"><textarea className="input" rows={2} value={s.footerText} onChange={set("footerText")} /></Field>
      </section>

      <div className="pt-2">
        <h2 className="text-xl">Homepage text, section by section</h2>
        <p className="mt-1 text-xs text-slate-500">
          The sections below are in the same order as the homepage. Each box already shows the text that is on the website now: change it and save. Clearing a box brings back the standard text.
          Use <code>{"{brand}"}</code> for the company name, <code>{"{short}"}</code> for its first word and <code>{"{count}"}</code> for a number. More codes are listed at the bottom of this page.
          Photos are changed in <Link href="/admin/site-photos" className="font-semibold text-ocean">Site Photos</Link>.
        </p>
      </div>

      {homeGroups.map((g, gi) => (
        <section key={g.title} className="card space-y-4 p-6">
          <div className="flex items-start gap-3">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ocean text-sm font-bold text-white">{gi + 1}</span>
            <div>
              <h2 className="text-lg">{g.title}</h2>
              <p className="text-xs text-slate-500">{g.note}</p>
            </div>
          </div>
          {g.extra === "hero" && (
            <div className="space-y-4">
              {text("heroTitle", "Main heading (the last words “Sri Lanka” are coloured) *")}
              <Field label="Supporting text (for search engines, not shown) *" error={fields.heroSubtitle}><textarea className="input" rows={2} value={s.heroSubtitle} onChange={set("heroSubtitle")} /></Field>
            </div>
          )}
          {g.extra === "about" && (
            <Field label="About text (first paragraph is the highlighted one; also used on the About page)"><textarea className="input" rows={5} value={s.aboutText} onChange={set("aboutText")} /></Field>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            {g.fields.map((f) => {
              const val = s.homeContent[f.key] ?? "";
              return (
                <div key={f.key} className={f.long ? "sm:col-span-2" : ""}>
                  <Field label={f.label}>
                    {f.long ? (
                      <textarea className="input" rows={2} maxLength={600} value={val} onChange={setHome(f.key)} />
                    ) : (
                      <input className="input" maxLength={600} value={val} onChange={setHome(f.key)} />
                    )}
                  </Field>
                  {val.trim() !== f.def && (
                    <button type="button" className="mt-1 text-xs font-semibold text-ocean hover:underline" onClick={() => setS((cur) => ({ ...cur, homeContent: { ...cur.homeContent, [f.key]: f.def } }))}>
                      Reset to standard
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ))}

      <section className="card p-5">
        <h2 className="font-display text-lg font-bold text-ink">Short codes</h2>
        <p className="mt-1 text-xs text-ink-soft">Type these inside any text above. The site swaps each one for the real value.</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-xs uppercase tracking-wide text-ink-soft">
                <th className="py-1.5 pr-4">Code</th>
                <th className="py-1.5 pr-4">Shows</th>
                <th className="py-1.5">Example</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              <tr>
                <td className="py-1.5 pr-4"><code>{"{brand}"}</code></td>
                <td className="py-1.5 pr-4">Full company name</td>
                <td className="py-1.5">Welcome to {"{brand}"}</td>
              </tr>
              <tr>
                <td className="py-1.5 pr-4"><code>{"{short}"}</code></td>
                <td className="py-1.5 pr-4">First word of the company name</td>
                <td className="py-1.5">{"{short}"} activities</td>
              </tr>
              <tr>
                <td className="py-1.5 pr-4"><code>{"{count}"}</code></td>
                <td className="py-1.5 pr-4">Number that fits the box (destinations or places)</td>
                <td className="py-1.5">See All {"{count}"} Destinations</td>
              </tr>
              <tr>
                <td className="py-1.5 pr-4"><code>{"{destinations}"}</code></td>
                <td className="py-1.5 pr-4">Total destinations on the site</td>
                <td className="py-1.5">Explore {"{destinations}"} destinations</td>
              </tr>
              <tr>
                <td className="py-1.5 pr-4"><code>{"{places}"}</code></td>
                <td className="py-1.5 pr-4">Total places in the guide</td>
                <td className="py-1.5">{"{places}"} places to discover</td>
              </tr>
              <tr>
                <td className="py-1.5 pr-4"><code>{"{phone}"}</code></td>
                <td className="py-1.5 pr-4">Phone number from Contact settings</td>
                <td className="py-1.5">Call us on {"{phone}"}</td>
              </tr>
              <tr>
                <td className="py-1.5 pr-4"><code>{"{whatsapp}"}</code></td>
                <td className="py-1.5 pr-4">WhatsApp number</td>
                <td className="py-1.5">Chat on {"{whatsapp}"}</td>
              </tr>
              <tr>
                <td className="py-1.5 pr-4"><code>{"{email}"}</code></td>
                <td className="py-1.5 pr-4">Contact email</td>
                <td className="py-1.5">Write to {"{email}"}</td>
              </tr>
              <tr>
                <td className="py-1.5 pr-4"><code>{"{address}"}</code></td>
                <td className="py-1.5 pr-4">Office address</td>
                <td className="py-1.5">Visit us at {"{address}"}</td>
              </tr>
              <tr>
                <td className="py-1.5 pr-4"><code>{"{year}"}</code></td>
                <td className="py-1.5 pr-4">Current year, updates itself</td>
                <td className="py-1.5">Since 2015 · {"{year}"} season</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <div className="flex justify-end">
        <button className="btn-primary" disabled={busy}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save settings</button>
      </div>
    </form>
  );
}
