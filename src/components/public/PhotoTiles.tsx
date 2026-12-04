import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function SectionTitle({ script, title }: { script: string; title: string }) {
  return (
    <div className="text-center">
      <p className="font-script text-[34px] leading-none text-ocean sm:text-[44px]">{script}</p>
      <h2 className="h-section mt-1">{title}</h2>
    </div>
  );
}

/** Photo grid with the name laid over each picture; items with an `href` are links. */
export function PhotoTiles({ items, aspect }: { items: { name: string; image: string; href?: string }[]; aspect: string }) {
  return (
    <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
      {items.map((it) => {
        const body = (
          <>
            <Image src={it.image} alt={it.name} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover transition duration-500 group-hover:scale-105" />
            <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
            <span className="absolute inset-x-3 bottom-3 font-display text-lg font-bold uppercase leading-tight text-white sm:text-xl">{it.name}</span>
          </>
        );
        const cls = cn("group relative block overflow-hidden rounded-2xl bg-deep", aspect);
        return <li key={it.name}>{it.href ? <Link href={it.href} className={cls}>{body}</Link> : <div className={cls}>{body}</div>}</li>;
      })}
    </ul>
  );
}
