"use client";

import { useEffect, useRef } from "react";

const SIZE = 24; // arrow size in px
const TIP_X = SIZE / 2; // the arrow's tip sits this far in from the left edge
const INTERACTIVE = "a, button, [role='button'], summary, label, select";
const TEXT_FIELD = "input:not([type='checkbox']):not([type='radio']):not([type='range']):not([type='submit']), textarea";

/**
 * Minimal cursor: a small red arrow that follows the mouse closely and grows a little over
 * clickable elements. Mouse only: skipped on touch screens and under reduced motion, so the
 * native cursor is only hidden while this is actually running. Text fields keep the normal caret.
 */
export function CursorGlow() {
  const dot = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = dot.current;
    if (!el) return;
    if (!window.matchMedia("(pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const root = document.documentElement;
    root.classList.add("custom-cursor");

    let x = -100, y = -100, px = x, py = y, scale = 1, target = 1;
    let visible = false, hidden = false, raf = 0;

    const show = (on: boolean) => {
      const next = on && !hidden;
      if (next === visible) return;
      visible = next;
      el.style.opacity = next ? "1" : "0";
    };
    const inspect = (t: Element | null) => {
      hidden = !!t?.closest?.(TEXT_FIELD);
      target = t?.closest?.(INTERACTIVE) ? 1.3 : 1;
    };
    const move = (e: MouseEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (px < -50) { px = x; py = y; }
      inspect(e.target as Element | null);
      show(true);
    };
    // Scrolling moves content under a still mouse without firing mousemove, so re-check what is under it.
    let scrollQueued = false;
    const onScroll = () => {
      if (scrollQueued || !visible) return;
      scrollQueued = true;
      requestAnimationFrame(() => {
        scrollQueued = false;
        inspect(document.elementFromPoint(x, y));
        show(true);
      });
    };
    const leave = () => show(false);

    const tick = () => {
      px += (x - px) * 0.6;
      py += (y - py) * 0.6;
      scale += (target - scale) * 0.2;
      el.style.transform = `translate3d(${px - TIP_X}px, ${py}px, 0) scale(${scale})`;
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", move, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    root.addEventListener("mouseleave", leave);
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("scroll", onScroll);
      root.removeEventListener("mouseleave", leave);
      cancelAnimationFrame(raf);
      root.classList.remove("custom-cursor");
    };
  }, []);

  return (
    <svg
      ref={dot}
      aria-hidden
      viewBox="0 0 512 512"
      style={{ width: SIZE, height: SIZE, transformOrigin: `${TIP_X}px 0` }}
      className="pointer-events-none fixed left-0 top-0 z-[1000] hidden opacity-0 transition-opacity duration-200 [@media(pointer:fine)]:block"
    >
      <path d="M256 0 0 510 256 354Z" fill="#f93904" />
      <path d="M256 0 512 510 256 354Z" fill="#d63103" />
    </svg>
  );
}
