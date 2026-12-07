"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Eye, Mail, Phone } from "lucide-react";
import { api } from "@/lib/client";
import { DeleteButton, EmptyState, Notice } from "@/components/admin/ui";
import { Modal } from "@/components/admin/Modal";
import { cn, formatDate } from "@/lib/utils";

export type InquiryRow = {
  id: string; name: string; email: string; phone: string | null; message: string;
  status: "PENDING" | "CONTACTED" | "CONFIRMED" | "COMPLETED"; createdAt: string; packageTitle: string | null;
  reference: string | null; details: Record<string, string | number> | null;
};

const styles = {
  PENDING: "bg-amber-100 text-amber-800",
  CONTACTED: "bg-sky/20 text-deep",
  CONFIRMED: "bg-ocean text-white",
  COMPLETED: "bg-emerald-100 text-emerald-700",
} as const;

const dots = { PENDING: "bg-amber-500", CONTACTED: "bg-sky", CONFIRMED: "bg-ocean", COMPLETED: "bg-emerald-500" } as const;
const options = [["PENDING", "Pending"], ["CONTACTED", "Contacted"], ["CONFIRMED", "Confirmed"], ["COMPLETED", "Completed"]] as const;

function StatusSelect({ row }: { row: InquiryRow }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLUListElement>(null);

  // fixed positioning keeps the list from being clipped by the scrolling table card
  useEffect(() => {
    if (!pos) return;
    const close = () => setPos(null);
    const away = (e: MouseEvent) => {
      if (!btn.current?.contains(e.target as Node) && !menu.current?.contains(e.target as Node)) close();
    };
    const key = (e: KeyboardEvent) => e.key === "Escape" && (close(), btn.current?.focus());
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", key);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("mousedown", away);
      document.removeEventListener("keydown", key);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [pos]);

  function toggle() {
    if (pos) return setPos(null);
    const r = btn.current!.getBoundingClientRect();
    const flip = window.innerHeight - r.bottom < 190;
    setPos({ top: flip ? r.top - 4 - 176 : r.bottom + 4, left: r.left });
  }

  async function change(status: string) {
    setPos(null);
    if (status === row.status) return;
    setBusy(true); setError("");
    const r = await api(`/api/inquiries/${row.id}`, "PATCH", { status });
    setBusy(false);
    if (!r.ok) return setError(r.data.error ?? "Failed");
    router.refresh();
  }

  return (
    <>
      <button
        ref={btn}
        type="button"
        aria-label="Inquiry status"
        aria-haspopup="listbox"
        aria-expanded={!!pos}
        disabled={busy}
        onClick={toggle}
        className={cn("inline-flex cursor-pointer items-center gap-1.5 rounded-full py-1.5 pl-3.5 pr-2.5 text-xs font-semibold outline-none transition focus-visible:ring-2 focus-visible:ring-ocean/40 disabled:opacity-60", styles[row.status])}
      >
        {options.find(([v]) => v === row.status)?.[1]}
        <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", pos && "rotate-180")} />
      </button>
      {pos && (
        <ul
          ref={menu}
          role="listbox"
          style={{ top: pos.top, left: pos.left }}
          className="fixed z-50 w-44 rounded-2xl bg-white p-1.5 shadow-xl ring-1 ring-slate-900/5"
        >
          {options.map(([v, l]) => (
            <li key={v} role="option" aria-selected={v === row.status}>
              <button
                type="button"
                onClick={() => change(v)}
                className={cn("flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-slate-700 transition hover:bg-mist", v === row.status && "bg-mist text-deep")}
              >
                <span className={cn("h-2 w-2 rounded-full", dots[v])} />
                <span className="flex-1">{l}</span>
                {v === row.status && <Check className="h-4 w-4 text-ocean" />}
              </button>
            </li>
          ))}
        </ul>
      )}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </>
  );
}

export function InquiriesManager({ rows, filter }: { rows: InquiryRow[]; filter?: string }) {
  const router = useRouter();
  const [view, setView] = useState<InquiryRow | null>(null);
  return (
    <>
      <div className="mb-4 flex flex-wrap gap-2">
        {[["", "All"], ["PENDING", "Pending"], ["CONTACTED", "Contacted"], ["CONFIRMED", "Confirmed"], ["COMPLETED", "Completed"]].map(([v, l]) => (
          <a key={v} href={v ? `/admin/inquiries?status=${v}` : "/admin/inquiries"} className={cn("badge px-4 py-1.5 text-sm", (filter ?? "") === v ? "bg-ocean text-white" : "bg-white ring-1 ring-slate-200 hover:bg-mist")}>{l}</a>
        ))}
      </div>
      {rows.length === 0 ? (
        <EmptyState title="No inquiries" text="Customer inquiries from the website will appear here." />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-slate-100 bg-mist text-xs uppercase tracking-wide text-slate-500">
              <tr><th className="p-4">From</th><th className="p-4">Message</th><th className="p-4">Received</th><th className="p-4">Status</th><th className="p-4 text-right">Actions</th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-slate-50 align-top last:border-0">
                  <td className="p-4"><p className="font-semibold">{r.name}</p><p className="text-xs text-slate-500">{r.email}</p>{r.reference && <p className="mt-1 font-mono text-xs">{r.reference}</p>}{r.packageTitle && <p className="mt-1 text-xs text-ocean">Re: {r.packageTitle}</p>}</td>
                  <td className="max-w-xs p-4 text-slate-600"><p className="line-clamp-2">{r.message}</p></td>
                  <td className="whitespace-nowrap p-4 text-slate-500">{formatDate(r.createdAt)}</td>
                  <td className="p-4"><StatusSelect row={r} /></td>
                  <td className="p-4">
                    <div className="flex justify-end gap-1">
                      <button className="grid h-9 w-9 place-items-center rounded-lg text-ocean hover:bg-mist" aria-label={`View inquiry from ${r.name}`} onClick={() => setView(r)}><Eye className="h-4 w-4" /></button>
                      <DeleteButton url={`/api/inquiries/${r.id}`} label={`inquiry from ${r.name}`} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {view && (
        <Modal title="Inquiry details" onClose={() => setView(null)}>
          <div className="space-y-4 text-[15px]">
            <div className="grid gap-3 sm:grid-cols-2">
              <div><p className="text-xs uppercase text-slate-500">Name</p><p className="font-semibold">{view.name}</p></div>
              <div><p className="text-xs uppercase text-slate-500">Received</p><p>{formatDate(view.createdAt)}</p></div>
              <div><p className="text-xs uppercase text-slate-500">Email</p><a className="inline-flex items-center gap-1.5 text-ocean" href={`mailto:${view.email}`}><Mail className="h-4 w-4" />{view.email}</a></div>
              <div><p className="text-xs uppercase text-slate-500">Phone</p>{view.phone ? <a className="inline-flex items-center gap-1.5 text-ocean" href={`tel:${view.phone}`}><Phone className="h-4 w-4" />{view.phone}</a> : <p className="text-slate-400">Not provided</p>}</div>
            </div>
            {view.packageTitle && <Notice kind="success">About package: {view.packageTitle}</Notice>}
            {view.details && (
              <dl className="grid gap-x-4 gap-y-2 rounded-xl border border-slate-200 p-4 text-sm sm:grid-cols-2">
                {[["reference", view.reference ?? ""], ...Object.entries(view.details)].map(([k, v]) => (
                  <div key={k}><dt className="text-xs uppercase text-slate-500">{String(k).replace(/([A-Z])/g, " $1")}</dt><dd className="font-medium">{v}</dd></div>
                ))}
              </dl>
            )}
            <div><p className="text-xs uppercase text-slate-500">Message</p><p className="mt-1 whitespace-pre-line rounded-xl bg-mist p-4">{view.message}</p></div>
            <div className="flex justify-end gap-2">
              <button className="btn-blue btn-sm" onClick={async () => { await api(`/api/inquiries/${view.id}`, "PATCH", { status: "CONTACTED" }); setView(null); router.refresh(); }}>Mark as contacted</button>
              <button className="btn-primary btn-sm" onClick={async () => { await api(`/api/inquiries/${view.id}`, "PATCH", { status: "COMPLETED" }); setView(null); router.refresh(); }}>Mark as completed</button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
