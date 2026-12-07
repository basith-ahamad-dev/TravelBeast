"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client";
import { Notice } from "@/components/admin/ui";
import { cn } from "@/lib/utils";
import { effectForMonth, seasonInfo, type SeasonEffect, type SeasonMode } from "@/data/season";

const effects = Object.keys(seasonInfo) as SeasonEffect[];

export function SeasonManager({ initial }: { initial: SeasonMode }) {
  const router = useRouter();
  const [mode, setMode] = useState<SeasonMode>(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const now = seasonInfo[effectForMonth(new Date().getMonth())];

  async function pick(next: SeasonMode) {
    if (busy || next === mode) return;
    const before = mode;
    setMode(next); setBusy(true); setError(""); setSaved(false);
    const r = await api("/api/season", "PUT", { seasonMode: next });
    setBusy(false);
    if (!r.ok) { setMode(before); setError(r.data.error ?? "Could not save"); return; }
    setSaved(true);
    router.refresh();
  }

  const card = (value: SeasonMode, title: string, sub: string, text: string) => (
    <button
      key={value}
      type="button"
      onClick={() => pick(value)}
      disabled={busy}
      aria-pressed={mode === value}
      className={cn("rounded-2xl border-2 p-4 text-left transition", mode === value ? "border-ocean bg-ocean/5 shadow" : "border-slate-200 bg-white hover:border-ocean/50")}
    >
      <p className="font-heading text-base font-semibold">{title}</p>
      <p className="text-xs font-semibold uppercase tracking-wide text-sunset">{sub}</p>
      <p className="mt-1 text-sm text-slate-600">{text}</p>
    </button>
  );

  return (
    <div className="space-y-6">
      {error && <Notice kind="error">{error}</Notice>}
      {saved && <Notice kind="success">Saved. The website header now uses this setting.</Notice>}
      <section className="card space-y-4 p-6">
        <h2 className="text-lg">Mode</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {card("auto", "Automatic", `Right now: ${now.label}`, "Follows the visitor's calendar month and switches by itself when the month changes.")}
          {card("off", "Off", "No animation", "The header stays plain.")}
        </div>
      </section>
      <section className="card space-y-4 p-6">
        <h2 className="text-lg">Always show one effect</h2>
        <p className="text-sm text-slate-600">Pick an effect to show it all year instead of following the calendar.</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {effects.map((e) => card(e, seasonInfo[e].label, seasonInfo[e].months, seasonInfo[e].text))}
        </div>
        <p className="text-xs text-slate-500">Visitors who ask their device to reduce motion never see the animation.</p>
      </section>
    </div>
  );
}
