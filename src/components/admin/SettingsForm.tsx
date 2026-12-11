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
  const [s, setS] = useState(initial);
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
    const r = await api("/api/settings", "PUT", { ...s, logoUrl: logo[0]?.url ?? "", footerLogoUrl: footerLogo[0]?.url ?? "" });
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
        <h2 className="text-lg">Homepage hero</h2>
        {text("heroTitle", "Heading *")}
        <Field label="Supporting text *" error={fields.heroSubtitle}><textarea className="input" rows={2} value={s.heroSubtitle} onChange={set("heroSubtitle")} /></Field>
        <p className="text-xs text-slate-500">To change the homepage photos, go to <Link href="/admin/site-photos" className="font-semibold text-ocean">Site Photos</Link>.</p>
      </section>

      <section className="card space-y-4 p-6">
        <h2 className="text-lg">About page & footer</h2>
        <Field label="About text"><textarea className="input" rows={4} value={s.aboutText} onChange={set("aboutText")} /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Mission"><textarea className="input" rows={3} value={s.mission} onChange={set("mission")} /></Field>
          <Field label="Vision"><textarea className="input" rows={3} value={s.vision} onChange={set("vision")} /></Field>
        </div>
        <Field label="Footer description"><textarea className="input" rows={2} value={s.footerText} onChange={set("footerText")} /></Field>
      </section>

      <section className="card space-y-5 p-6">
        <div>
          <h2 className="text-lg">Homepage sections</h2>
          <p className="mt-1 text-xs text-slate-500">
            Change the headings, texts and buttons of each homepage section. Leave a box empty to use the standard text (shown in the box).
            <code className="mx-1">{"{brand}"}</code> is replaced by the company name and <code className="mx-1">{"{short}"}</code> by its first word and <code className="mx-1">{"{count}"}</code> by a number.
            The hero heading and the About text are edited above.
          </p>
        </div>
        {homeGroups.map((g) => (
          <fieldset key={g.title} className="space-y-3 rounded-xl border border-slate-200 p-4">
            <legend className="px-2 text-sm font-semibold text-ocean">{g.title}</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {g.fields.map((f) => (
                <div key={f.key} className={f.long ? "sm:col-span-2" : ""}>
                <Field label={f.label}>
                  {f.long ? (
                    <textarea className="input" rows={2} maxLength={600} placeholder={f.def} value={s.homeContent[f.key] ?? ""} onChange={setHome(f.key)} />
                  ) : (
                    <input className="input" maxLength={600} placeholder={f.def} value={s.homeContent[f.key] ?? ""} onChange={setHome(f.key)} />
                  )}
                </Field>
                </div>
              ))}
            </div>
          </fieldset>
        ))}
      </section>

      <div className="flex justify-end">
        <button className="btn-primary" disabled={busy}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save settings</button>
      </div>
    </form>
  );
}
