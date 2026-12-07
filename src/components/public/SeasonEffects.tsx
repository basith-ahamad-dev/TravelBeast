"use client";

import { useEffect, useRef, useState } from "react";
import { effectForMonth, type SeasonEffect, type SeasonMode } from "@/data/season";

/**
 * Decorative seasonal particles around the header (one light canvas, no layout impact).
 * It sits behind the header content, ignores the pointer, pauses when hidden and is skipped for reduced motion.
 */

const EXTRA = 130; // px the effect falls below the header bar

type P = { x: number; y: number; r: number; v: number; o: number; ph: number; sw: number; rot: number; vr: number; c: string; k: number };

const PALETTE: Record<SeasonEffect, string[]> = {
  snow: ["255,255,255"],
  sunshine: ["255,196,60", "255,170,40", "255,214,110"],
  petals: ["248,160,190", "252,205,222", "255,255,255", "244,132,172"],
  rain: ["70,140,190"],
  leaves: ["76,154,82", "118,170,72", "214,160,32", "226,176,60"],
};

function count(effect: SeasonEffect, w: number) {
  const per: Record<SeasonEffect, number> = { snow: 34, sunshine: 30, petals: 26, rain: 46, leaves: 20 };
  return Math.round(Math.min(1, Math.max(0.4, w / 1200)) * per[effect]);
}

function spawn(effect: SeasonEffect, w: number, h: number, first: boolean): P {
  const rnd = Math.random;
  const c = PALETTE[effect][Math.floor(rnd() * PALETTE[effect].length)];
  const p: P = { x: rnd() * w, y: first ? rnd() * h : -20, r: 0, v: 0, o: 0, ph: rnd() * 6.28, sw: 0, rot: rnd() * 6.28, vr: 0, c, k: rnd() };
  switch (effect) {
    case "snow": p.r = 1.4 + rnd() * 3; p.v = 14 + p.r * 7; p.o = 0.55 + rnd() * 0.4; p.sw = 10 + rnd() * 14; break;
    case "sunshine": p.r = 1.6 + rnd() * 3.4; p.v = -(6 + rnd() * 10); p.o = 0.3 + rnd() * 0.5; p.sw = 8 + rnd() * 12; if (!first) p.y = h + 10; break;
    case "petals": p.r = 4 + rnd() * 4; p.v = 20 + rnd() * 18; p.o = 0.6 + rnd() * 0.35; p.sw = 16 + rnd() * 20; p.vr = (rnd() - 0.5) * 2.4; break;
    case "rain": p.r = 9 + rnd() * 14; p.v = 330 + rnd() * 170; p.o = 0.12 + rnd() * 0.22; p.sw = 0; p.y = first ? rnd() * h : -30; break;
    case "leaves": p.r = 6 + rnd() * 5; p.v = 22 + rnd() * 20; p.o = 0.7 + rnd() * 0.25; p.sw = 20 + rnd() * 26; p.vr = (rnd() - 0.5) * 1.8; break;
  }
  return p;
}

function draw(ctx: CanvasRenderingContext2D, effect: SeasonEffect, p: P, x: number, t: number) {
  ctx.globalAlpha = p.o;
  if (effect === "snow") {
    const g = ctx.createRadialGradient(x, p.y, 0, x, p.y, p.r);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.65, "rgba(255,255,255,0.95)");
    g.addColorStop(1, "rgba(200,225,245,0.25)");
    ctx.fillStyle = g;
    ctx.strokeStyle = "rgba(150,190,220,0.55)"; // keeps white flakes visible on the white header
    ctx.lineWidth = 0.7;
    ctx.beginPath(); ctx.arc(x, p.y, p.r, 0, 6.283); ctx.fill(); ctx.stroke();
  } else if (effect === "sunshine") {
    const tw = 0.6 + 0.4 * Math.sin(t * 1.6 + p.ph);
    ctx.globalAlpha = p.o * tw;
    const g = ctx.createRadialGradient(x, p.y, 0, x, p.y, p.r * 2.6);
    g.addColorStop(0, `rgba(${p.c},1)`);
    g.addColorStop(0.35, `rgba(${p.c},0.55)`);
    g.addColorStop(1, `rgba(${p.c},0)`);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, p.y, p.r * 2.6, 0, 6.283); ctx.fill();
  } else if (effect === "rain") {
    ctx.strokeStyle = `rgba(${p.c},1)`;
    ctx.lineWidth = 1;
    ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x, p.y); ctx.lineTo(x - p.r * 0.18, p.y - p.r); ctx.stroke();
  } else {
    ctx.save();
    ctx.translate(x, p.y);
    ctx.rotate(p.rot);
    const flip = Math.cos(t * 1.4 + p.ph); // tumbles as if turning in the air
    ctx.scale(1, 0.35 + 0.65 * Math.abs(flip));
    ctx.fillStyle = `rgb(${p.c})`;
    ctx.beginPath();
    if (effect === "petals") {
      ctx.moveTo(0, -p.r);
      ctx.bezierCurveTo(p.r * 0.95, -p.r * 0.7, p.r * 0.8, p.r * 0.8, 0, p.r);
      ctx.bezierCurveTo(-p.r * 0.8, p.r * 0.8, -p.r * 0.95, -p.r * 0.7, 0, -p.r);
      ctx.fill();
      if (p.c === "255,255,255") { ctx.strokeStyle = "rgba(240,150,185,0.8)"; ctx.lineWidth = 0.8; ctx.stroke(); }
    } else {
      ctx.moveTo(0, -p.r * 1.2);
      ctx.bezierCurveTo(p.r * 1.0, -p.r * 0.4, p.r * 0.8, p.r * 0.7, 0, p.r * 1.2);
      ctx.bezierCurveTo(-p.r * 0.8, p.r * 0.7, -p.r * 1.0, -p.r * 0.4, 0, -p.r * 1.2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.45)"; ctx.lineWidth = 0.7;
      ctx.beginPath(); ctx.moveTo(0, -p.r * 1.1); ctx.lineTo(0, p.r * 1.1); ctx.stroke();
    }
    ctx.restore();
  }
}

export function SeasonEffects({ mode }: { mode: SeasonMode }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [month, setMonth] = useState<number | null>(null);
  const [still, setStill] = useState(true); // true until we know motion is allowed

  // visitor's own calendar month; re-check so the effect switches when the month changes
  useEffect(() => {
    const read = () => setMonth(new Date().getMonth());
    read();
    const id = window.setInterval(read, 60_000);
    document.addEventListener("visibilitychange", read);
    return () => { window.clearInterval(id); document.removeEventListener("visibilitychange", read); };
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setStill(mq.matches);
    read();
    mq.addEventListener("change", read);
    return () => mq.removeEventListener("change", read);
  }, []);

  const effect: SeasonEffect | null = mode === "off" || month === null ? null : mode === "auto" ? effectForMonth(month) : mode;

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    if (!canvas || !host || !effect || still) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0, h = 0, parts: P[] = [], raf = 0, last = 0, t = 0, visible = true;
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = host.clientWidth;
      h = host.clientHeight + EXTRA;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = count(effect, w);
      parts = Array.from({ length: n }, () => spawn(effect, w, h, true));
    };
    size();
    const ro = new ResizeObserver(() => { if (host.clientWidth !== w) size(); });
    ro.observe(host);

    const frame = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) { last = 0; return; }
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now; t += dt;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        p.y += p.v * dt;
        p.rot += p.vr * dt;
        const x = p.x + (p.sw ? Math.sin(t * (0.5 + p.k * 0.5) + p.ph) * p.sw : 0) + (effect === "rain" ? -p.y * 0.09 : 0);
        draw(ctx, effect, p, x, t);
        if (p.v > 0 ? p.y > h + 20 : p.y < -20) parts[i] = spawn(effect, w, h, false);
      }
      raf = requestAnimationFrame(frame);
    };
    const start = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }, { threshold: 0 });
    io.observe(host);
    document.addEventListener("visibilitychange", start);
    start();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      document.removeEventListener("visibilitychange", start);
      ctx.clearRect(0, 0, w, h);
    };
  }, [effect, still]);

  if (!effect || still) return null;
  // sits behind the header content; pointer events pass straight through
  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-0 w-full" style={{ height: "calc(100% + 130px)" }} />;
}
