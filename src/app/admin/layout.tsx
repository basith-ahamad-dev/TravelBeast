import type { Metadata } from "next";
import { CursorGlow } from "@/components/public/CursorGlow";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <CursorGlow />
    </>
  );
}
