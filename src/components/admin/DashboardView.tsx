import Link from "next/link";
import { AlertCircle, CheckCircle2, ChevronRight } from "lucide-react";
import { Inbox, Plus } from "@/components/admin/AdminIcons";
import { cn, formatDate } from "@/lib/utils";
import { StorageMeter } from "@/components/admin/StorageMeter";

/** Draws one of the PNG icons in public/images/admin-icons as a mask, so it takes the current text colour. */
function MaskIcon({ name, className }: { name: string; className?: string }) {
  const url = `url(/images/admin-icons/${name}.png)`;
  return <span aria-hidden className={cn("inline-block bg-current", className)} style={{ maskImage: url, WebkitMaskImage: url, maskSize: "contain", WebkitMaskSize: "contain", maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat", maskPosition: "center", WebkitMaskPosition: "center" }} />;
}

const actions = [
  { href: "/admin/tours/new", label: "Add a package", text: "Prices, itinerary and photos", icon: "plus", tint: "bg-sunset text-white" },
  { href: "/admin/gallery", label: "Upload gallery photos", text: "Add pictures to the Gallery page", icon: "upload-photo", tint: "bg-ocean text-white" },
  { href: "/admin/site-photos", label: "Change site photos", text: "Homepage and page banners", icon: "swap-photo", tint: "bg-deep text-white" },
  { href: "/admin/destinations", label: "Update destinations", text: "Photos, descriptions and map pins", icon: "location", tint: "bg-ocean text-white" },
  { href: "/admin/reviews", label: "Add a review", text: "Customer or Google reviews", icon: "add-review", tint: "bg-gold text-deep" },
  { href: "/admin/settings", label: "Edit contact details", text: "Phone, WhatsApp, social links", icon: "settings", tint: "bg-deep text-white" },
];

type Props = {
  storage: React.ComponentProps<typeof StorageMeter>["usage"];
  counts: { tours: number; destinations: number; gallery: number; reviews: number; newEnquiries: number };
  todo: { href: string; title: string; detail: string }[];
  recent: { id: string; name: string; about: string; createdAt: Date; status: string }[];
  logos: { header: string; footer: string; headerCustom: boolean; footerCustom: boolean };
};

export function DashboardView({ counts, todo, recent, storage, logos }: Props) {
  const stats = [
    { label: "Packages", value: counts.tours, icon: "route", href: "/admin/tours" },
    { label: "Destinations", value: counts.destinations, icon: "location", href: "/admin/destinations" },
    { label: "Gallery photos", value: counts.gallery, icon: "photos", href: "/admin/gallery" },
    { label: "Reviews", value: counts.reviews, icon: "reviews", href: "/admin/reviews" },
    { label: "New enquiries", value: counts.newEnquiries, icon: "inbox", href: "/admin/inquiries" },
  ];
  const n = counts.newEnquiries;

  return (
    <>
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-deep to-ocean p-6 text-white shadow-lift sm:p-8">
        <div>
          <h1 className="font-display text-4xl font-extrabold uppercase leading-none text-white sm:text-5xl">Welcome back</h1>
          <p className="mt-2 text-white/80">
            {n === 0 ? "No enquiries are waiting for a reply." : `${n} new ${n === 1 ? "enquiry is" : "enquiries are"} waiting for a reply.`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/inquiries" className="btn-primary btn-sm"><Inbox className="h-4 w-4" /> View enquiries</Link>
          <Link href="/admin/tours/new" className="btn-ghost btn-sm"><Plus className="h-4 w-4" /> New package</Link>
        </div>
      </section>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map(({ label, value, icon, href }) => (
          <Link key={label} href={href} className="card group p-5 last:col-span-2 hover:-translate-y-0.5 hover:shadow-lift sm:last:col-span-1">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-ocean/10 text-ocean transition group-hover:bg-ocean group-hover:text-white"><MaskIcon name={icon} className="h-5 w-5" /></span>
            <p className="mt-3 font-heading text-3xl font-semibold leading-none">{value}</p>
            <p className="mt-1 text-sm text-slate-500">{label}</p>
          </Link>
        ))}
      </div>

      <section className="card mt-6 p-6">
        <div className="mb-2 flex items-center justify-between"><h2 className="text-lg">Storage</h2><Link href="/admin/storage" className="text-sm font-semibold text-ocean hover:text-sunset">Details</Link></div>
        <StorageMeter usage={storage} />
      </section>

      <section className="card mt-6 p-6">
        <div className="mb-4 flex items-center justify-between"><h2 className="text-lg">Your logos</h2><Link href="/admin/settings" className="text-sm font-semibold text-ocean hover:text-sunset">Change</Link></div>
        <div className="grid gap-4 sm:grid-cols-2">
          {([
            { label: "Header logo", src: logos.header, custom: logos.headerCustom, bg: "bg-white border border-slate-200" },
            { label: "Footer logo", src: logos.footer, custom: logos.footerCustom, bg: "bg-deep" },
          ]).map(({ label, src, custom, bg }) => (
            <div key={label}>
              <p className="mb-2 flex items-center gap-2 text-sm font-semibold">
                {label}
                <span className={cn("badge", custom ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600")}>{custom ? "uploaded" : "default"}</span>
              </p>
              <div className={cn("grid h-32 place-items-center rounded-2xl p-4", bg)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={label} className="max-h-full max-w-full object-contain" />
              </div>
            </div>
          ))}
        </div>
      </section>

      <h2 className="mb-3 mt-8 text-lg">Update your website</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {actions.map(({ href, label, text, icon, tint }) => (
          <Link key={href} href={href} className="card group flex items-center gap-4 p-4 hover:-translate-y-0.5 hover:shadow-lift">
            <span className={cn("grid h-12 w-12 shrink-0 place-items-center rounded-full", tint)}><MaskIcon name={icon} className="h-6 w-6" /></span>
            <div className="min-w-0 flex-1"><p className="font-semibold">{label}</p><p className="text-sm text-slate-500">{text}</p></div>
            <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:translate-x-1 group-hover:text-sunset" />
          </Link>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <h2 className="mb-3 flex items-center gap-2 text-lg">
            Needs attention
            {todo.length > 0 && <span className="badge bg-amber-100 text-amber-800">{todo.length}</span>}
          </h2>
          {todo.length === 0 ? (
            <p className="flex items-center gap-2 text-sm text-emerald-700"><CheckCircle2 className="h-4 w-4" /> Everything is filled in.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {todo.map((t) => (
                <li key={t.title + t.detail}>
                  <Link href={t.href} className="flex items-center gap-3 py-3 hover:text-ocean">
                    <AlertCircle className="h-5 w-5 shrink-0 text-amber-500" />
                    <span className="min-w-0 flex-1"><span className="block font-semibold">{t.title}</span><span className="block text-sm text-slate-500">{t.detail}</span></span>
                    <ChevronRight className="h-4 w-4 shrink-0" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card p-6">
          <div className="mb-3 flex items-center justify-between"><h2 className="text-lg">Recent enquiries</h2><Link href="/admin/inquiries" className="text-sm font-semibold text-ocean hover:text-sunset">View all</Link></div>
          {recent.length === 0 ? <p className="text-sm text-slate-500">No enquiries yet.</p> : (
            <ul className="divide-y divide-slate-100">
              {recent.map((i) => (
                <li key={i.id} className="flex items-center gap-3 py-3">
                  <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-mist font-heading font-semibold uppercase text-ocean">{i.name.charAt(0)}</span>
                  <div className="min-w-0 flex-1"><p className="truncate font-semibold">{i.name}</p><p className="truncate text-sm text-slate-500">{i.about}</p></div>
                  <div className="shrink-0 text-right"><p className="text-xs text-slate-500">{formatDate(i.createdAt)}</p><span className={cn("badge mt-1", i.status === "PENDING" ? "bg-amber-100 text-amber-800" : i.status === "COMPLETED" ? "bg-emerald-100 text-emerald-700" : "bg-sky/20 text-deep")}>{i.status.toLowerCase()}</span></div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
