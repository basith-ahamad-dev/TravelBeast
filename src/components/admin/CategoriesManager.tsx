"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Pencil, Plus } from "@/components/admin/AdminIcons";
import { DeleteButton, Notice } from "@/components/admin/ui";
import { api } from "@/lib/client";

type Row = { id: string; name: string; count: number };

export function CategoriesManager({ rows }: { rows: Row[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const r = await api("/api/tour-categories", "POST", { name });
    setBusy(false);
    if (!r.ok) return setError(r.data.fields?.name ?? r.data.error ?? "Could not add category");
    setName("");
    router.refresh();
  }

  async function save(id: string) {
    setBusy(true);
    setError("");
    const r = await api(`/api/tour-categories/${id}`, "PATCH", { name: editName });
    setBusy(false);
    if (!r.ok) return setError(r.data.fields?.name ?? r.data.error ?? "Could not save");
    setEditId(null);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <form onSubmit={add} className="card flex flex-wrap items-center gap-3 p-4">
        <input className="input min-w-0 flex-1" placeholder="New category name, e.g. Honeymoon" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
        <button className="btn-primary btn-sm" disabled={busy || name.trim().length < 2}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Add category
        </button>
      </form>
      {error && <Notice kind="error">{error}</Notice>}
      <ul className="card divide-y divide-slate-100">
        {rows.map((c) => (
          <li key={c.id} className="flex flex-wrap items-center gap-3 p-4">
            {editId === c.id ? (
              <>
                <input className="input min-w-0 flex-1" value={editName} onChange={(e) => setEditName(e.target.value)} maxLength={60} autoFocus />
                <button className="btn-primary btn-sm" disabled={busy} onClick={() => save(c.id)}>Save</button>
                <button className="btn btn-sm border border-slate-300" onClick={() => setEditId(null)}>Cancel</button>
              </>
            ) : (
              <>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{c.name}</p>
                  <p className="text-xs text-slate-500">{c.count} package{c.count === 1 ? "" : "s"}</p>
                </div>
                <button type="button" aria-label={`Rename ${c.name}`} onClick={() => { setEditId(c.id); setEditName(c.name); setError(""); }} className="grid h-9 w-9 place-items-center rounded-lg text-ocean hover:bg-mist">
                  <Pencil className="h-4 w-4" />
                </button>
                <DeleteButton url={`/api/tour-categories/${c.id}`} label={c.name} />
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
