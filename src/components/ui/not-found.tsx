import type { ComponentProps, ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface NotFoundProps extends Omit<ComponentProps<"section">, "title"> {
  /** Large decorative code above the title. Pass `null` to hide it. */
  code?: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  /** Buttons or links. Pass `null` to hide them. */
  actions?: ReactNode;
  /** Optional slot between the description and the actions. */
  search?: ReactNode;
}

const defaultActions = (
  <>
    <Link href="/" className="btn-blue">Go home</Link>
    <Link href="/packages" className="btn-outline">Browse packages</Link>
  </>
);

/** Centred "page not found" section, themed with the TravelBeast colours. */
export function NotFound({
  code = "404",
  title = "We couldn't find that page",
  description = "It may have moved, or the trip is no longer available.",
  actions = defaultActions,
  search,
  className,
  ...props
}: NotFoundProps) {
  return (
    <section data-slot="not-found" className={cn("py-16 sm:py-24", className)} {...props}>
      <div className="container-page flex flex-col items-center text-center">
        {code != null ? (
          <p
            aria-hidden="true"
            className="font-heading text-7xl font-bold leading-none tracking-tight text-sunset sm:text-9xl"
          >
            {code}
          </p>
        ) : null}
        <h1 className={cn("max-w-2xl text-3xl font-semibold text-balance text-deep sm:text-4xl", code != null && "mt-6")}>
          {title}
        </h1>
        {description ? <p className="mt-4 max-w-xl text-lg text-pretty text-slate-600">{description}</p> : null}
        {search ? <div className="mt-8 w-full max-w-md">{search}</div> : null}
        {actions ? <div className="mt-10 flex flex-wrap items-center justify-center gap-3">{actions}</div> : null}
      </div>
    </section>
  );
}

export default NotFound;
