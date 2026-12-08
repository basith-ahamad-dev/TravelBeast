"use client";

import { useEffect, useRef, useState } from "react";
import { type SeasonEffect, type SeasonMode } from "@/data/season";

/**
 * Decorative seasonal particles around the header (one light canvas, no layout impact).
 * It sits behind the header content, ignores the pointer, pauses when hidden and is skipped for reduced motion.
 */

const EXTRA = 130; // minimum px the effect falls below the header bar
const END_SELECTOR = "[data-season-end]"; // the effect runs down to the bottom of this element (the hero)

type P = { x: number; y: number; r: number; v: number; o: number; ph: number; sw: number; rot: number; vr: number; c: string; k: number };

const PALETTE: Record<SeasonEffect, string[]> = {
  snow: ["255,255,255"],
  sunshine: ["255,196,60", "255,170,40", "255,214,110"],
  petals: ["248,160,190", "252,205,222", "255,255,255", "244,132,172"],
  rain: ["70,140,190"],
  leaves: ["76,154,82", "118,170,72", "214,160,32", "226,176,60"],
};

type Curve = { x0: number; w: number; top: number; h: number };

/** The header's white logo curve (same path as the SVG in Navbar), sampled as [x, y] in its 200 x 40 box. */
const CURVE_PTS: [number, number][] = (() => {
  const pts: [number, number][] = [];
  const bez = (p0: number[], p1: number[], p2: number[], p3: number[]) => {
    for (let i = 0; i <= 24; i++) {
      const t = i / 24, m = 1 - t;
      pts.push([m * m * m * p0[0] + 3 * m * m * t * p1[0] + 3 * m * t * t * p2[0] + t * t * t * p3[0], m * m * m * p0[1] + 3 * m * m * t * p1[1] + 3 * m * t * t * p2[1] + t * t * t * p3[1]]);
    }
  };
  bez([0, 0], [46, 0], [58, 40], [100, 40]);
  bez([100, 40], [142, 40], [154, 0], [200, 0]);
  return pts;
})();

function curveV(u: number): number { // curve depth (0..40) at horizontal position u (0..200)
  for (let i = 1; i < CURVE_PTS.length; i++) {
    const [x1, y1] = CURVE_PTS[i];
    if (x1 >= u) { const [x0, y0] = CURVE_PTS[i - 1]; return x1 === x0 ? y1 : y0 + ((u - x0) / (x1 - x0)) * (y1 - y0); }
  }
  return 0;
}

/** Pre-rendered frost that follows the header's bottom edge, including the dip around the logo. */
function buildFrost(w: number, hh: number, extra: number, dpr: number, curve: Curve | null): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = Math.round(w * dpr); c.height = Math.round((hh + extra) * dpr);
  const g = c.getContext("2d")!;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const rnd = Math.random;
  const inCurve = (x: number) => !!curve && x > curve.x0 && x < curve.x0 + curve.w;
  const edge = (x: number) => (curve && inCurve(x) ? curve.top + (curveV(((x - curve.x0) / curve.w) * 200) / 40) * curve.h : hh);
  // icy rim: above the edge on the flat parts, a soft frozen glow just below the edge along the curve
  const above = g.createLinearGradient(0, 0, 0, 22);
  above.addColorStop(0, "rgba(190,225,250,0)"); above.addColorStop(1, "rgba(170,215,248,0.55)");
  const below = g.createLinearGradient(0, 0, 0, 9);
  below.addColorStop(0, "rgba(185,222,250,0.8)"); below.addColorStop(1, "rgba(185,222,250,0)");
  for (let x = 0; x < w; x += 2) {
    const e = edge(x);
    g.save(); g.translate(0, inCurve(x) ? e : e - 22);
    g.fillStyle = inCurve(x) ? below : above; g.fillRect(x, 0, 2.2, inCurve(x) ? 9 : 22);
    g.restore();
  }
  // a visible frozen border line right along the edge (flat parts and the logo curve)
  g.lineJoin = "round";
  const edgePath = () => { g.beginPath(); for (let x = 0; x <= w; x += 2) { const e = edge(x); x ? g.lineTo(x, e) : g.moveTo(x, e); } };
  edgePath(); g.strokeStyle = "rgba(120,180,230,0.55)"; g.lineWidth = 4.5; g.stroke();
  edgePath(); g.strokeStyle = "rgba(190,225,250,0.9)"; g.lineWidth = 3; g.stroke();
  edgePath(); g.strokeStyle = "rgba(255,255,255,0.98)"; g.lineWidth = 1.4; g.stroke();
  // frosted corners
  for (const cx of [0, w]) {
    const cg = g.createRadialGradient(cx, hh, 0, cx, hh, Math.min(150, w * 0.3));
    cg.addColorStop(0, "rgba(200,232,252,0.7)"); cg.addColorStop(1, "rgba(200,232,252,0)");
    g.fillStyle = cg; g.fillRect(0, 0, w, hh + extra);
  }
  // feathery ice growing up from the flat rim
  g.lineCap = "round";
  for (let x = 0; x < w; x += 5 + rnd() * 9) {
    if (curve && x > curve.x0 - 4 && x < curve.x0 + curve.w + 4) continue;
    const len = 4 + rnd() * rnd() * 20, lean = (rnd() - 0.5) * 7;
    g.strokeStyle = `rgba(${rnd() < 0.5 ? "255,255,255" : "150,200,238"},${0.5 + rnd() * 0.4})`;
    g.lineWidth = 0.7;
    g.beginPath(); g.moveTo(x, hh); g.lineTo(x + lean, hh - len);
    g.moveTo(x + lean * 0.5, hh - len * 0.5); g.lineTo(x + lean * 0.5 + 4, hh - len * 0.5 - 4);
    g.moveTo(x + lean * 0.5, hh - len * 0.5); g.lineTo(x + lean * 0.5 - 4, hh - len * 0.5 - 4);
    g.stroke();
  }
  // icicles hanging from the edge (they follow the curve too)
  for (let x = 6; x < w; x += 14 + rnd() * 34) {
    const e = edge(x), len = 6 + rnd() * rnd() * 30, bw = 2 + rnd() * 2.5;
    const ig = g.createLinearGradient(0, e, 0, e + len);
    ig.addColorStop(0, "rgba(205,234,252,0.9)"); ig.addColorStop(1, "rgba(235,248,255,0.35)");
    g.fillStyle = ig; g.strokeStyle = "rgba(140,190,230,0.6)"; g.lineWidth = 0.6;
    g.beginPath(); g.moveTo(x - bw, e - 1); g.lineTo(x + bw, e - 1); g.lineTo(x + (rnd() - 0.5), e + len); g.closePath();
    g.fill(); g.stroke();
  }
  return c;
}

/** Frosted fir frame down both sides, cut from the pine-frost artwork (public/season). Height-scaled so it never stretches. */
const sideImgs: { l?: HTMLImageElement; r?: HTMLImageElement } = {};
function loadSides(done: () => void) {
  (["l", "r"] as const).forEach((k) => {
    if (sideImgs[k]) return;
    const im = new Image();
    im.onload = () => { sideImgs[k] = im; done(); };
    im.src = k === "l" ? "/season/frost-left.webp" : "/season/frost-right.webp";
  });
}
function buildSides(w: number, h: number, dpr: number): HTMLCanvasElement | null {
  if (!sideImgs.l || !sideImgs.r) return null;
  const c = document.createElement("canvas");
  c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
  const g = c.getContext("2d")!;
  g.scale(dpr, dpr);
  const sw = Math.min(w * 0.22, Math.max(70, h * (330 / 1400))); // strip width on screen
  const sh = sw * (1400 / 330);                                   // keep the artwork's proportions
  for (let y = 0; y < h; y += sh - 2) {
    g.drawImage(sideImgs.l, 0, y, sw, sh);
    g.drawImage(sideImgs.r, w - sw, y, sw, sh);
  }
  return c;
}

function count(effect: SeasonEffect, w: number) {
  const per: Record<SeasonEffect, number> = { snow: 90, sunshine: 30, petals: 26, rain: 46, leaves: 20 };
  return Math.round(Math.min(1, Math.max(0.4, w / 1200)) * per[effect]);
}

function spawn(effect: SeasonEffect, w: number, h: number, first: boolean): P {
  const rnd = Math.random;
  const c = PALETTE[effect][Math.floor(rnd() * PALETTE[effect].length)];
  const p: P = { x: rnd() * w, y: first ? rnd() * h : -20, r: 0, v: 0, o: 0, ph: rnd() * 6.28, sw: 0, rot: rnd() * 6.28, vr: 0, c, k: rnd() };
  switch (effect) {
    case "snow": { // three depth layers like a real snowfall: far specks, mid flakes, big soft blurred near flakes
      const d = rnd(), depth = d > 0.8 ? 2 : d > 0.5 ? 1 : 0;
      p.k = depth;
      p.r = depth === 2 ? 5.5 + rnd() * 4.5 : depth === 1 ? 2.5 + rnd() * 1.5 : 1.3 + rnd();
      p.v = depth === 2 ? 70 + rnd() * 25 : depth === 1 ? 40 + rnd() * 20 : 24 + rnd() * 14;
      p.o = depth === 2 ? 0.3 + rnd() * 0.2 : depth === 1 ? 0.7 + rnd() * 0.25 : 0.5 + rnd() * 0.35;
      p.sw = 4 + rnd() * (depth === 2 ? 22 : 12); break; }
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
    const R = p.k === 2 ? p.r : p.r * 1.2; // soft round flake, no crystals
    const g = ctx.createRadialGradient(x, p.y, 0, x, p.y, R);
    g.addColorStop(0, p.k === 2 ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,1)");
    g.addColorStop(p.k === 2 ? 0.55 : 0.42, p.k === 2 ? "rgba(255,255,255,0.42)" : "rgba(255,255,255,0.86)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, p.y, R, 0, 6.283); ctx.fill();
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
  const [still, setStill] = useState(true); // true until we know motion is allowed

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setStill(mq.matches);
    read();
    mq.addEventListener("change", read);
    return () => mq.removeEventListener("change", read);
  }, []);

  const effect: SeasonEffect | null = mode === "off" ? null : mode;

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    if (!canvas || !host || !effect || still) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0, h = 0, extra = EXTRA, sides: HTMLCanvasElement | null = null, frost: HTMLCanvasElement | null = null, frostH = 0, builtKey = "", seenKey = "", seenAt = 0, dprNow = 1, glints: { x: number; y: number; r: number; ph: number }[] = [], parts: P[] = [], raf = 0, last = 0, t = 0, visible = true;
    const readCurve = (): Curve | null => {
      const sv = host.querySelector<SVGElement>('svg[viewBox="0 0 200 40"]');
      if (!sv) return null;
      const r = sv.getBoundingClientRect(), hr = host.getBoundingClientRect();
      return r.width > 1 ? { x0: r.left - hr.left, w: r.width, top: r.top - hr.top, h: r.height } : null;
    };
    const makeFrost = () => {
      const hh = host.clientHeight, curve = readCurve();
      frostH = hh + extra;
      frost = buildFrost(w, hh, extra, dprNow, curve);
      builtKey = keyOf();
    };
    // the frost must match the header's height and logo curve, which animate when the page scrolls
    const keyOf = () => {
      const c = readCurve();
      return host.clientHeight + "|" + (c ? [c.x0, c.w, c.top, c.h].map(Math.round).join(",") : "-");
    };
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = host.clientWidth; dprNow = dpr;
      const hero = document.querySelector<HTMLElement>(END_SELECTOR);
      extra = Math.max(EXTRA, hero ? hero.offsetHeight + hero.offsetTop + 8 : window.innerHeight - host.clientHeight);
      h = host.clientHeight + extra;
      canvas.style.height = `${h}px`;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (effect === "snow") {
        // frozen header border disabled for now: call makeFrost() here to bring it back
        glints = Array.from({ length: Math.round(Math.min(1, w / 1000) * 14) + 4 }, () => ({ x: Math.random() * w, y: (h - extra) * (0.2 + Math.random() * 0.8), r: 2 + Math.random() * 3, ph: Math.random() * 6.28 }));
      }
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
      // keep the effect inside the hero: stop at its bottom edge, also while the page scrolls
      const heroEl = document.querySelector<HTMLElement>(END_SELECTOR);
      const clipH = heroEl ? Math.min(h, Math.max(0, heroEl.getBoundingClientRect().bottom - host.getBoundingClientRect().top)) : h;
      if (clipH <= 0) { raf = requestAnimationFrame(frame); return; }
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, w, clipH); ctx.clip();
      if (frost) {
        const k = keyOf();
        if (k !== seenKey) { seenKey = k; seenAt = now; }
        if (k !== builtKey && now - seenAt > 120) makeFrost(); // rebuild once the header has stopped resizing
      }
      if (frost && builtKey === seenKey) {
        ctx.globalAlpha = 1;
        ctx.drawImage(frost, 0, 0, w, frostH);
        for (const q of glints) { // twinkling ice glints
          const a = Math.max(0, Math.sin(t * 1.3 + q.ph)) ** 3;
          if (a < 0.05) continue;
          ctx.globalAlpha = a * 0.9;
          ctx.strokeStyle = "rgba(255,255,255,1)"; ctx.lineWidth = 1.1;
          ctx.beginPath(); ctx.moveTo(q.x - q.r, q.y); ctx.lineTo(q.x + q.r, q.y); ctx.moveTo(q.x, q.y - q.r); ctx.lineTo(q.x, q.y + q.r); ctx.stroke();
          ctx.strokeStyle = "rgba(130,185,230,1)"; ctx.lineWidth = 0.5; ctx.stroke();
        }
      }
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        p.y += p.v * dt;
        p.rot += p.vr * dt;
        const x = p.x + (p.sw ? Math.sin(t * (0.5 + p.k * 0.5) + p.ph) * p.sw : 0) + (effect === "rain" ? -p.y * 0.09 : 0) + (effect === "snow" ? Math.sin(t * 0.35) * 14 : 0);
        draw(ctx, effect, p, x, t);
        if (p.v > 0 ? p.y > h + 20 : p.y < -20) parts[i] = spawn(effect, w, h, false);
      }
      ctx.restore();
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
  return (
    <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-0 w-full" style={{ height: `calc(100% + ${EXTRA}px)` }} />
  );
}
