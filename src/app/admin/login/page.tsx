import Image from "next/image";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export default async function LoginPage() {
  if (await getSession()) redirect("/admin/dashboard");
  return (
    <main className="grid min-h-screen place-items-center bg-gradient-to-br from-[#06344f] via-deep to-ocean p-4">
      <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-lift">
        <div className="h-1.5 bg-gradient-to-r from-sunset via-gold to-ocean" />
        <div className="p-8">
        <Image src="/images/brand/logo-full.png" alt="TravelBeast Tourism" width={832} height={1000} className="mx-auto h-32 w-auto object-contain" priority />
        <h1 className="mt-3 text-center font-display text-4xl font-extrabold uppercase leading-none">Admin Login</h1>
        <p className="mt-1 text-center text-sm text-slate-500">Sign in to manage your website.</p>
        <LoginForm />
        </div>
      </div>
    </main>
  );
}
