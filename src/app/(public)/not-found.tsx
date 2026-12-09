import { NotFound } from "@/components/ui/not-found";

export default function NotFoundPage() {
  return (
    <>
      {/* Slim band so the fixed navbar stays readable; no hero section. */}
      <div className="h-24 bg-deep lg:h-28" />
      <NotFound />
    </>
  );
}
