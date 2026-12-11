import { db } from "@/lib/db";
import { DashboardView } from "@/components/admin/DashboardView";
import { getSettings } from "@/lib/queries";
import { storageUsage } from "@/server/storage-usage";

export default async function DashboardPage() {
  const [settings, tours, drafts, destinations, gallery, reviews, newEnquiries, recent] = await Promise.all([
    getSettings(),
    db.tourPackage.count(),
    db.tourPackage.findMany({ where: { published: false }, select: { id: true, title: true } }),
    db.destination.findMany({ select: { name: true, coverUrl: true }, orderBy: { name: "asc" } }),
    db.galleryImage.count(),
    db.review.count(),
    db.inquiry.count({ where: { status: "PENDING" } }),
    db.inquiry.findMany({ orderBy: { createdAt: "desc" }, take: 5, include: { package: { select: { title: true } }, tour: { select: { title: true } } } }),
  ]);
  const coverless = await db.tourPackage.findMany({ where: { OR: [{ coverUrl: null }, { coverUrl: "" }] }, select: { id: true, title: true } });

  const storage = await storageUsage();

  const noPhotoDest = destinations.filter((d) => !d.coverUrl).map((d) => d.name);
  const contact = ([["email", settings.email], ["phone", settings.phone], ["WhatsApp", settings.whatsapp]] as const).filter(([, v]) => !v).map(([k]) => k);
  const todo = [
    contact.length > 0 && { href: "/admin/settings", title: "Add your contact details", detail: `Missing: ${contact.join(", ")}` },
    noPhotoDest.length > 0 && { href: "/admin/destinations", title: `${noPhotoDest.length} destination(s) without a photo`, detail: noPhotoDest.join(", ") },
    ...coverless.map((t) => ({ href: `/admin/tours/${t.id}/edit`, title: "Package without a cover photo", detail: t.title })),
    ...drafts.map((t) => ({ href: `/admin/tours/${t.id}/edit`, title: "Package not published yet", detail: t.title })),
  ].filter((x) => !!x);

  return (
    <DashboardView
      storage={storage}
      counts={{ tours, destinations: destinations.length, gallery, reviews, newEnquiries }}
      todo={todo}
      logos={{
        header: !settings.logoUrl || settings.logoUrl === "/images/brand/logo.jpg" ? "/images/brand/logo-full.png" : settings.logoUrl,
        footer: settings.footerLogoUrl || "/images/brand/logo-footer-arizona.png",
        headerCustom: !!settings.logoUrl && settings.logoUrl !== "/images/brand/logo.jpg",
        footerCustom: !!settings.footerLogoUrl,
      }}
      recent={recent.map((i) => ({ id: i.id, name: i.name, about: i.tour?.title ?? i.package?.title ?? i.message, createdAt: i.createdAt, status: i.status }))}
    />
  );
}
