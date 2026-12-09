import Link from "next/link";
import { Pencil, Plus } from "@/components/admin/AdminIcons";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/admin/PageHeader";
import { MoveButtons } from "@/components/admin/MoveButtons";
import { DeleteButton, EmptyState, ToggleButton } from "@/components/admin/ui";
import { lowestTier, usd } from "@/lib/tour-pricing";

export default async function AdminToursPage() {
  const tours = await db.tourPackage.findMany({ include: { category: true, pricing: true, _count: { select: { enquiries: true } } }, orderBy: [{ sortOrder: "asc" }, { title: "asc" }] });
  return (
    <>
      <PageHeader title="Packages" subtitle="Packages, itineraries and group pricing." action={<Link href="/admin/tours/new" className="btn-primary btn-sm"><Plus className="h-4 w-4" /> New package</Link>} />
      {tours.length === 0 ? (
        <EmptyState title="No packages yet" text="Create a package, or run npm run db:seed:tours to load the sample packages." />
      ) : (
        <ul className="card divide-y divide-slate-100">
          {tours.map((t, i) => (
            <li key={t.id} className="flex flex-wrap items-center gap-3 p-4">
              <MoveButtons type="tour" id={t.id} label={t.title} first={i === 0} last={i === tours.length - 1} />
              <div className="min-w-[12rem] flex-1">
                <p className="font-semibold">{t.title}</p>
                <p className="text-xs text-slate-500">
                  {t.category.name} · {t.durationDays} days · {t.pricing.length ? `from ${usd(lowestTier(t.pricing).pricePerPerson)}` : "no price"} · {t._count.enquiries} enquiries
                </p>
              </div>
              <ToggleButton url={`/api/tours/${t.id}`} field="published" value={t.published} onLabel="Published" offLabel="Draft" />
              <Link href={`/admin/tours/${t.id}/edit`} aria-label={`Edit ${t.title}`} className="grid h-9 w-9 place-items-center rounded-lg text-ocean hover:bg-mist"><Pencil className="h-4 w-4" /></Link>
              <DeleteButton url={`/api/tours/${t.id}`} label={t.title} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
