import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function SectionTitle({ script, title }: { script: string; title: string }) {
  return (
    <div className="text-center">
      <p className="script-line text-[34px] text-ocean sm:text-[44px]">{script}</p>
      <h2 className="h-section">{title}</h2>
    </div>
  );
}

/** Photo grid with the name laid over each picture; items with an `href` are links. `tabletRow` shows one swipeable row on tablets. */
export function PhotoTiles({ items, aspect, tabletRow }: { items: { name: string; image: string; href?: string }[]; aspect: string; tabletRow?: boolean }) {
  return (
    <ul className={cn("mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4", tabletRow && "no-scrollbar sm:max-lg:flex sm:max-lg:snap-x sm:max-lg:snap-mandatory sm:max-lg:overflow-x-auto")}>
      {items.map((it) => {
        const body = (
          <>
            <Image src={it.image} alt={it.name} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover transition duration-500 group-hover:scale-105" />
            <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
            <span className="absolute inset-x-3 bottom-3 font-display text-lg font-bold uppercase leading-tight text-white sm:text-xl">{it.name}</span>
          </>
        );
        const cls = cn("group relative block overflow-hidden rounded-2xl bg-deep", aspect);
        return <li key={it.name} className={cn(tabletRow && "sm:max-lg:w-[40%] sm:max-lg:shrink-0 sm:max-lg:snap-start")}>{it.href ? <Link href={it.href} className={cls}>{body}</Link> : <div className={cls}>{body}</div>}</li>;
      })}
    </ul>
  );
}
