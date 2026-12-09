"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Pencil, Plus, Save } from "@/components/admin/AdminIcons";
import { api } from "@/lib/client";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { DeleteButton, Field, Notice } from "@/components/admin/ui";
import { Modal } from "@/components/admin/Modal";

export type PlaceRow = {
  id: string; name: string; intro: string; location: string; lat: number; lng: number;
  imageUrl: string | null; imageAlt: string; attractions: string[]; activities: string[];
  history: string; bestTime: string; tips: string;
};

const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);

function PlaceForm({ initial, onClose }: { initial?: PlaceRow; onClose: () => void }) {
  const router = useRouter();
  const [f, setF] = useState({
    name: initial?.name ?? "",
    intro: initial?.intro ?? "",
    location: initial?.location ?? "",
    lat: String(initial?.lat ?? ""),
    lng: String(initial?.lng ?? ""),
    imageAlt: initial?.imageAlt ?? "",
    attractions: initial?.attractions.join("\n") ?? "",
    activities: initial?.activities.join("\n") ?? "",
    history: initial?.history ?? "",
    bestTime: initial?.bestTime ?? "",
    tips: initial?.tips ?? "",
  });
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? null);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  async function save(ev: React.FormEvent) {
    ev.preventDefault();
    setBusy(true); setError(""); setFields({});
    const r = await api(initial ? `/api/tour-places/${initial.id}` : "/api/tour-places", initial ? "PUT" : "POST", {
      ...f, imageUrl, attractions: lines(f.attractions), activities: lines(f.activities),
    });
    setBusy(false);
    if (!r.ok) { setError(r.data.error ?? "Could not save"); setFields(r.data.fields ?? {}); return; }
    onClose();
    router.refresh();
  }

  const input = (k: keyof typeof f, label: string) => (
    <Field label={label} error={fields[k]}><input className="input" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></Field>
  );
  const area = (k: keyof typeof f, label: string, rows = 3) => (
    <Field label={label} error={fields[k]}><textarea className="input" rows={rows} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></Field>
  );

  return (
    <form onSubmit={save} className="space-y-4" noValidate>
      {error && <Notice kind="error">{error}</Notice>}
      {input("name", "Name *")}
      {input("location", "Location (district, province) *")}
      <div className="grid gap-4 sm:grid-cols-2">
        {input("lat", "Latitude *")}
        {input("lng", "Longitude *")}
      </div>
      {area("intro", "Short introduction *")}
      {area("history", "History and heritage of the place", 7)}
      {input("bestTime", "Best time to visit (e.g. December to April)")}
      {area("attractions", "Main attractions (one per line)")}
      {area("activities", "Recommended activities (one per line)")}
      {area("tips", "Visitor tips")}
      <ImageUploader size="1200 × 900 px (4:3 landscape)" label="Photo" value={imageUrl ? [{ url: imageUrl }] : []} onChange={(v) => setImageUrl(v[0]?.url ?? null)} />
      {input("imageAlt", "Photo description (alt text)")}
      <div className="flex justify-end gap-2">
        <button type="button" className="btn btn-sm border border-slate-300" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn-primary btn-sm" disabled={busy}><Save className="h-4 w-4" /> Save</button>
      </div>
    </form>
  );
}

export function TourPlacesManager({ rows }: { rows: PlaceRow[] }) {
  const [editing, setEditing] = useState<PlaceRow | "new" | null>(null);
  return (
    <>
      <div className="mb-4 flex justify-end">
        <button className="btn-primary btn-sm" onClick={() => setEditing("new")}><Plus className="h-4 w-4" /> Add destination</button>
      </div>
      <ul className="card divide-y divide-slate-100">
        {rows.map((r) => (
          <li key={r.id} className="flex items-center gap-3 p-4">
            <div className="flex-1">
              <p className="font-semibold">{r.name}</p>
              <p className="text-xs text-slate-500">{r.location}{r.imageUrl ? "" : " · no photo yet"}</p>
            </div>
            <button className="grid h-9 w-9 place-items-center rounded-lg text-ocean hover:bg-mist" aria-label={`Edit ${r.name}`} onClick={() => setEditing(r)}><Pencil className="h-4 w-4" /></button>
            <DeleteButton url={`/api/tour-places/${r.id}`} label={r.name} />
          </li>
        ))}
      </ul>
      {editing && (
        <Modal title={editing === "new" ? "Add destination" : "Edit destination"} onClose={() => setEditing(null)}>
          <PlaceForm initial={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />
        </Modal>
      )}
    </>
  );
}
