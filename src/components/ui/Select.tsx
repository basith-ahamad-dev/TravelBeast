"use client";

import { Children, isValidElement, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  value: string;
  // same shape as a native select, so existing handlers keep working
  onChange?: (e: any) => void;
  children: React.ReactNode;
  className?: string;
  id?: string;
  disabled?: boolean;
  "aria-label"?: string;
};

type Opt = { value: string; label: React.ReactNode; disabled?: boolean };

/** Drop-in replacement for <select> with a styled list instead of the browser's. */
export function Select({ value, onChange, children, className, id, disabled, "aria-label": ariaLabel }: Props) {
  const uid = useId();
  const [pos, setPos] = useState<{ top: number; left: number; width: number; flip: boolean } | null>(null);
  const [active, setActive] = useState(-1);
  const btn = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLUListElement>(null);

  const options: Opt[] = [];
  Children.forEach(children, (c) => {
    if (!isValidElement(c) || c.type !== "option") return;
    const p = c.props as { value?: string; children?: React.ReactNode; disabled?: boolean };
    options.push({ value: String(p.value ?? p.children ?? ""), label: p.children, disabled: p.disabled });
  });
  const current = options.find((o) => o.value === value);
  const open = !!pos;

  useEffect(() => {
    if (!pos) return;
    const close = () => setPos(null);
    const away = (e: MouseEvent) => {
      if (!btn.current?.contains(e.target as Node) && !menu.current?.contains(e.target as Node)) close();
    };
    const scroll = (e: Event) => !menu.current?.contains(e.target as Node) && close();
    document.addEventListener("mousedown", away);
    window.addEventListener("scroll", scroll, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("mousedown", away);
      window.removeEventListener("scroll", scroll, true);
      window.removeEventListener("resize", close);
    };
  }, [pos]);

  useEffect(() => {
    if (open) menu.current?.querySelector<HTMLElement>("[data-active=true]")?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  function show() {
    const r = btn.current!.getBoundingClientRect();
    const flip = window.innerHeight - r.bottom < 260 && r.top > window.innerHeight - r.bottom;
    setPos({ top: flip ? r.top - 6 : r.bottom + 6, left: r.left, width: r.width, flip });
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
  }

  function pick(o: Opt) {
    if (o.disabled) return;
    setPos(null);
    btn.current?.focus();
    if (o.value !== value) onChange?.({ target: { value: o.value }, currentTarget: { value: o.value } });
  }

  function onKey(e: React.KeyboardEvent) {
    if (e.key === "Escape") return open ? (e.preventDefault(), setPos(null)) : undefined;
    if (e.key === "Tab") return setPos(null);
    const step = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (step) {
      e.preventDefault();
      if (!open) return show();
      let i = active;
      do i = (i + step + options.length) % options.length; while (options[i]?.disabled && i !== active);
      return setActive(i);
    }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!open) return show();
      if (options[active]) pick(options[active]);
    }
  }

  return (
    <>
      <button
        ref={btn}
        id={id}
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${uid}-list`}
        disabled={disabled}
        onClick={() => (open ? setPos(null) : show())}
        onKeyDown={onKey}
        className={cn("input flex items-center justify-between gap-2 text-left disabled:cursor-not-allowed disabled:opacity-60", className)}
      >
        <span className={cn("min-w-0 flex-1 truncate", !current?.value && "text-slate-400")}>{current?.label ?? ""}</span>
        <ChevronDown className={cn("h-4 w-4 shrink-0 text-slate-500 transition-transform", open && "rotate-180")} />
      </button>
      {pos && createPortal(
        <ul
          ref={menu}
          id={`${uid}-list`}
          role="listbox"
          style={{ left: pos.left, width: pos.width, ...(pos.flip ? { bottom: window.innerHeight - pos.top } : { top: pos.top }) }}
          className="fixed z-[1000] max-h-64 overflow-y-auto rounded-2xl bg-white p-1.5 shadow-xl ring-1 ring-slate-900/10"
        >
          {options.map((o, i) => (
            <li key={o.value + i} role="option" aria-selected={o.value === value} aria-disabled={o.disabled}>
              <button
                type="button"
                tabIndex={-1}
                data-active={i === active}
                disabled={o.disabled}
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(o)}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-slate-700 transition disabled:opacity-40",
                  i === active && "bg-mist",
                  o.value === value && "text-deep",
                )}
              >
                <span className="flex-1">{o.label}</span>
                {o.value === value && <Check className="h-4 w-4 text-ocean" />}
              </button>
            </li>
          ))}
        </ul>,
        document.body,
      )}
    </>
  );
}
