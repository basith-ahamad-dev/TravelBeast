"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { PinRing, Dashboard, Inbox, StarSolid, Package, Pin, Photos, AddPhoto, Drive, Gear, Sparkle, SignOut, OpenSite } from "@/components/admin/AdminIcons";
import { api } from "@/lib/client";
import { cn } from "@/lib/utils";

const groups = [
  { title: "Overview", items: [
    { href: "/admin/dashboard", label: "Dashboard", Icon: Dashboard },
    { href: "/admin/inquiries", label: "Inquiries", Icon: Inbox },
    { href: "/admin/reviews", label: "Reviews", Icon: StarSolid },
  ] },
  { title: "Tours", items: [
    { href: "/admin/tours", label: "Packages", Icon: Package },
    { href: "/admin/categories", label: "Categories", Icon: Photos },
    { href: "/admin/destinations", label: "Destinations", Icon: PinRing },
  ] },
  { title: "Website", items: [
    { href: "/admin/gallery", label: "Gallery", Icon: Photos },
    { href: "/admin/site-photos", label: "Site Photos", Icon: AddPhoto },
    { href: "/admin/season", label: "Seasonal Animation", Icon: Sparkle },
    { href: "/admin/storage", label: "Storage", Icon: Drive },
    { href: "/admin/settings", label: "Settings", Icon: Gear },
  ] },
];
const isActive = (path: string, href: string) => path === href || path.startsWith(href + "/");

export function AdminShell({ user, children }: { user: { name: string; email: string }; children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);

  async function logout() {
    await api("/api/auth/logout", "POST");
    router.replace("/admin/login");
    router.refresh();
  }

  const current = groups.flatMap((g) => g.items).find((i) => isActive(path, i.href));

  const sidebar = (
    <div className="flex h-full flex-col bg-gradient-to-b from-deep to-[#06344f] text-white/85">
      <div className="flex justify-center bg-white px-4 py-3">
        <Image src="/images/brand/logo-full.png" alt="TravelBeast Tourism" width={832} height={1000} priority className="h-24 w-auto object-contain" />
      </div>
      <div className="h-1 shrink-0 bg-gradient-to-r from-sunset via-gold to-ocean" />
      <nav className="flex-1 overflow-y-auto px-3 py-2" aria-label="Admin">
        {groups.map((g) => (
          <div key={g.title} className="mt-3">
            <p className="mb-1 px-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45">{g.title}</p>
            {g.items.map(({ href, label, Icon }) => {
              const active = isActive(path, href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "mb-0.5 flex items-center gap-3 rounded-full px-3.5 py-2 text-[15px] font-medium transition",
                    active ? "bg-gold font-semibold text-deep shadow-md" : "hover:bg-white/10 hover:text-white",
                  )}
                >
                  <Icon className="h-5 w-5" /> {label}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="border-t border-white/10 p-3">
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-full px-3.5 py-2 text-sm transition hover:bg-white/10">
          <SignOut className="h-4 w-4" /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="admin min-h-screen bg-mist">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{sidebar}</aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85%]">{sidebar}</aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <button className="grid h-10 w-10 shrink-0 place-items-center rounded-full hover:bg-mist lg:hidden" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu">
              {open ? <X /> : <Menu />}
            </button>
            <p className="truncate font-heading text-lg font-semibold">{current?.label ?? "Admin"}</p>
          </div>
          <div className="flex items-center gap-3">
            <a href="https://travelbeast.lk" target="_blank" rel="noopener noreferrer" aria-label="View website" className="flex h-10 items-center gap-2 rounded-full border-2 border-sunset bg-sunset px-3 text-sm font-semibold text-white transition hover:bg-white hover:text-sunset sm:px-5">
              <OpenSite className="h-4 w-4" /> <span className="hidden sm:inline">View website</span>
            </a>
            <div className="hidden text-right leading-tight md:block">
              <p className="text-sm font-semibold">{user.name}</p>
              <p className="text-xs text-slate-500">{user.email}</p>
            </div>
            <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ocean font-heading font-semibold uppercase text-white">{user.name.charAt(0)}</span>
          </div>
        </header>
        <main className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
