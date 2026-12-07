"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Trash2 } from "@/components/admin/AdminIcons";
import { api } from "@/lib/client";
import { Notice } from "@/components/admin/ui";

export function CleanupButton({ count }: { count: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ kind: "error" | "success"; text: string } | null>(null);

  async function run() {
    if (!window.confirm(`Delete ${count} unused photo(s)? This cannot be undone.`)) return;
    setBusy(true); setResult(null);
    const r = await api<{ deleted: number }>("/api/storage", "DELETE");
    setBusy(false);
    setResult(r.ok ? { kind: "success", text: `${r.data.deleted} photo(s) deleted.` } : { kind: "error", text: r.data.error ?? "Could not delete" });
    router.refresh();
  }

  return (
    <div className="space-y-3">
      {result && <Notice kind={result.kind}>{result.text}</Notice>}
      <button type="button" className="btn-danger btn-sm" disabled={busy || count === 0} onClick={run}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />} Delete unused photos
      </button>
    </div>
  );
}
