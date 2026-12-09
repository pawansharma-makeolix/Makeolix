import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import gsap from "gsap";
import {
  ArrowUpRight,
  Gift,
  MapPin,
  Megaphone,
  MonitorSmartphone,
  Search,
  Share2,
  ShoppingCart,
} from "lucide-react";
import Button from "./Button"; // <- apne project ke hisaab se path adjust karo

/* ════════════════════════════════════════════════════════════
   CONFIG
   ════════════════════════════════════════════════════════════ */

// public/ folder wali image. Better: rename -> christmas-eve.webp (chhota size = better LCP)
const BG_IMAGE = "/Magical Snowy Christmas Village-100kb.webp";

// Offer kab khatam hota hai (countdown iske hisaab se chalta hai). Date badal lena.
// Date nikal jaaye to countdown apne aap hide ho jaata hai.
const OFFER_END = new Date("2026-12-24T23:59:59+05:30").getTime();

const GOLD = "#fff"; // Christmas accent (baaki sab colors tumhare :root variables se)

const SERVICES = [
  {
    title: "SEO",
    Icon: Search,
    href: "/services/seo",
    desc: "Rank higher on Google with technical, on-page and content SEO.",
  },
  {
    title: "Performance Marketing",
    Icon: Megaphone,
    href: "/services/performance-marketing",
    desc: "ROI-focused ad campaigns that turn clicks into customers.",
  },
  {
    title: "Website Design & Development",
    Icon: MonitorSmartphone,
    href: "/services/website-design-development",
    desc: "Fast, modern, conversion-ready websites built to grow.",
  },
  {
    title: "Local SEO Services",
    Icon: MapPin,
    href: "/services/local-seo",
    desc: "Show up in Google Maps and “near me” searches.",
  },
  {
    title: "Ecommerce Development",
    Icon: ShoppingCart,
    href: "/services/ecommerce-development",
    desc: "High-converting online stores that make selling easy.",
  },
  {
    title: "Social Media Marketing",
    Icon: Share2,
    href: "/services/social-media-marketing",
    desc: "Grow your brand and engage your audience across platforms.",
  },
];

// Popup alignment: mobile (3 col) aur sm+ (6 col) dono me screen se bahar na jaaye
const POP_ALIGN = [
  "justify-start",
  "justify-center",
  "justify-end sm:justify-center",
  "justify-start sm:justify-center",
  "justify-center",
  "justify-end",
];

const TITLE_WORDS = [
  { w: "Unwrap" },
  { w: "30%", hl: true },
  { w: "Off", hl: true },
  { w: "&" },
  { w: "Grow" },
  { w: "Bigger" },
  { w: "in" },
  { w: "2027", hl: true },
];

// Santa SVG geometry (sack ka x, drop position nikalne ke liye)
const SANTA_VB_W = 900;
const SACK_CX = 552;

// Gift colours: c1/c2 = wrapping, r1/r2 = ribbon, glow = andar ki roshni
// (blue wale gifts tumhare --blue-* variables se aate hain)
const GIFT_STYLES = [
  { c1: "#d12c3f", c2: "#7d0f1d", r1: "#f6c453", r2: "#fff1a8", glow: "rgba(255,214,120,.9)" },
  { c1: "#18995f", c2: "#0a4a2f", r1: "#f6c453", r2: "#fff1a8", glow: "rgba(255,226,140,.9)" },
  { c1: "var(--blue-2)", c2: "var(--blue-1)", r1: "#cfd9e6", r2: "#ffffff", glow: "rgba(190,226,255,.9)" },
  { c1: "#f6f0e2", c2: "#cdbf9d", r1: "#d62839", r2: "#ff6b78", glow: "rgba(255,214,150,.9)" },
  { c1: "var(--blue-3)", c2: "var(--blue-1)", r1: "#f6c453", r2: "#fff1a8", glow: "rgba(255,226,140,.9)" },
  { c1: "#a81c2a", c2: "#5a0b15", r1: "#cfd9e6", r2: "#ffffff", glow: "rgba(255,200,200,.9)" },
];

// Background me girne wale gift colors [box, ribbon]
const TOY_COLORS = [
  ["#d62839", "#f6c453"],
  ["#0f7a4a", "#f6c453"],
  ["#1f6fd1", "#e3e9f0"],
  ["#f1ece0", "#d62839"],
];

const CONFETTI = ["#f6c453", "#fff1a8", "#d62839", "#19a86b", "#ffffff", "#5bc0ff"];

/* Fairy lights: 5 swags × 5 tiny bulbs (wire ke saath exact match) */
const BULB_COLORS = ["#fff1c9", "#ffd37a", "#fff1c9", "#ffb3bd", "#ffd37a"];
const BULBS = Array.from({ length: 25 }, (_, i) => {
  const swag = Math.floor(i / 5);
  const t = [0.1, 0.3, 0.5, 0.7, 0.9][i % 5];
  const x = swag * 200 + 200 * t;
  const y = (1 - t) ** 2 * 4 + 2 * (1 - t) * t * 56 + t * t * 4;
  return {
    left: x / 10,
    top: y,
    color: BULB_COLORS[i % BULB_COLORS.length],
    delay: (i * 0.41) % 2.6,
  };
});

const TRAIL = [
  { cx: 612, cy: 150, r: 3, d: 0 },
  { cx: 640, cy: 158, r: 2.2, d: 0.2 },
  { cx: 668, cy: 148, r: 3.4, d: 0.4 },
  { cx: 700, cy: 156, r: 2, d: 0.6 },
  { cx: 730, cy: 144, r: 2.8, d: 0.8 },
  { cx: 764, cy: 152, r: 2.2, d: 1 },
  { cx: 800, cy: 140, r: 3.2, d: 0.3 },
  { cx: 836, cy: 148, r: 2, d: 0.7 },
  { cx: 868, cy: 136, r: 2.6, d: 1.1 },
];

// Badge ka scalloped starburst path
const STAR_PATH = (() => {
  const n = 28;
  const ro = 77;
  const ri = 70;
  let d = "";
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? ri : ro;
    const a = (i * Math.PI) / n - Math.PI / 2;
    d += `${i ? "L" : "M"}${(100 + Math.cos(a) * r).toFixed(1)} ${(100 + Math.sin(a) * r).toFixed(1)} `;
  }
  return d + "Z";
})();

// Low-end / data-saver device detect (Santa + falling toys skip honge)
function detectLite() {
  if (typeof window === "undefined") return false;
  const n = navigator;
  const c = n.connection;
  if (c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || ""))) return true;
  if (n.deviceMemory && n.deviceMemory <= 2) return true;
  if (n.hardwareConcurrency && n.hardwareConcurrency <= 2) return true;
  return false;
}

/* ════════════════════════════════════════════════════════════
   SCOPED CSS (colors tumhare :root variables se)
   ════════════════════════════════════════════════════════════ */
const CSS = `
@keyframes mk-bulb{0%,100%{opacity:.45}50%{opacity:1}}
@keyframes mk-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
@keyframes mk-bob2{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
@keyframes mk-gallop-a{from{transform:rotate(-15deg)}to{transform:rotate(15deg)}}
@keyframes mk-gallop-b{from{transform:rotate(15deg)}to{transform:rotate(-15deg)}}
@keyframes mk-pulse{0%,100%{opacity:.55;transform:scale(.9)}50%{opacity:1;transform:scale(1.25)}}
@keyframes mk-trail{0%{opacity:0;transform:translateX(0) scale(.4)}30%{opacity:1}100%{opacity:0;transform:translateX(80px) scale(1)}}
@keyframes mk-spin{to{transform:rotate(360deg)}}
@keyframes mk-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
@keyframes mk-twinkle{0%,100%{opacity:.15;transform:scale(.5)}50%{opacity:1;transform:scale(1)}}
@keyframes mk-shine{0%{transform:translateX(-170%) skewX(-20deg)}55%,100%{transform:translateX(280%) skewX(-20deg)}}
@keyframes mk-shake{0%,100%{transform:rotate(0)}20%{transform:rotate(-5deg) scale(1.02)}40%{transform:rotate(5deg) scale(1.05)}60%{transform:rotate(-3deg)}80%{transform:rotate(2deg)}}

/* theme helpers (tumhare variables) */
.mk-muted{color:var(--text-muted)}
.mk-white{color:var(--white)}
.mk-glass{background:color-mix(in srgb,var(--bg-soft) 84%,transparent);border:1px solid rgba(246,196,83,.4)}
.mk-card{background:linear-gradient(160deg,var(--blue-1),var(--bg-main));border:1px solid rgba(246,196,83,.7)}
.mk-chip{background:linear-gradient(100deg,#fff1a8,#f6c453 60%,#e8a33d);color:var(--bg-main)}
.mk-goldtext{background:linear-gradient(100deg,#fff1a8,#f6c453 60%,#e8a33d);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}

.mk-bulb{animation:mk-bulb 2.4s ease-in-out infinite}
.mk-bob{animation:mk-bob .7s ease-in-out infinite}
.mk-leg-a{animation:mk-gallop-a .7s ease-in-out infinite alternate}
.mk-leg-b{animation:mk-gallop-b .7s ease-in-out infinite alternate}
.mk-pulse{animation:mk-pulse 1.4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.mk-trail{animation:mk-trail 1.7s linear infinite;transform-box:fill-box;transform-origin:center}

/* badge */
.mk-spin{animation:mk-spin 32s linear infinite;will-change:transform}
.mk-float{animation:mk-float 4.2s ease-in-out infinite}
.mk-twinkle{animation:mk-twinkle 2.2s ease-in-out infinite}
.mk-shine{animation:mk-shine 4.6s ease-in-out infinite}

/* gifts */
.mk-gift{--rx:0deg;--ry:0deg;transform:perspective(520px) rotateX(var(--rx)) rotateY(var(--ry));transition:transform .25s ease-out}
.mk-bobwrap{animation:mk-bob2 3.6s ease-in-out infinite}
.mk-shake{transform-origin:50% 92%}
[data-open="true"] .mk-shake{animation:mk-shake .45s ease-out}

.mk-lid{z-index:3;transform-origin:50% 100%;transition:transform .65s cubic-bezier(.34,1.56,.64,1) .14s,z-index 0s linear 0s}
[data-open="true"] .mk-lid{z-index:0;transform:translate(calc(40% * var(--dir)),-78%) rotate(calc(28deg * var(--dir)));transition:transform .65s cubic-bezier(.34,1.56,.64,1) .14s,z-index 0s linear .26s}

.mk-icon{z-index:1;opacity:0;transform:translateY(40%) scale(.35);transition:transform .75s cubic-bezier(.34,1.56,.64,1) .2s,opacity .25s ease .2s;box-shadow:0 0 26px rgba(246,196,83,.75);background:radial-gradient(circle at 30% 25%,#fff6c8,#f6c453 55%,#d99a2b)}
[data-open="true"] .mk-icon{opacity:1;transform:translateY(-90%) scale(1)}

.mk-glow{opacity:0;transform:scale(.4);transition:opacity .4s ease .1s,transform .7s cubic-bezier(.34,1.56,.64,1) .1s}
[data-open="true"] .mk-glow{opacity:1;transform:scale(1)}

.mk-rays{opacity:0;transition:opacity .5s ease .2s;animation:mk-spin 10s linear infinite;animation-play-state:paused;
  background:repeating-conic-gradient(from 0deg,rgba(255,232,150,.55) 0 7deg,transparent 7deg 22deg);
  -webkit-mask-image:radial-gradient(closest-side,#000 18%,transparent 78%);
  mask-image:radial-gradient(closest-side,#000 18%,transparent 78%)}
[data-open="true"] .mk-rays{opacity:.9;animation-play-state:running}

[data-inview="false"] .mk-anim{animation-play-state:paused!important}
@media (prefers-reduced-motion:reduce){
  .mk-anim{animation:none!important}
  .mk-lid,.mk-icon,.mk-glow,.mk-gift{transition-duration:.01s!important;transition-delay:0s!important}
}
`;

/* ════════════════════════════════════════════════════════════
   1) FAIRY LIGHTS
   ════════════════════════════════════════════════════════════ */
function Lights() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-[25] h-[60px]"
    >
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1000 60"
        preserveAspectRatio="none"
      >
        <path
          d="M0 4 Q100 56 200 4 Q300 56 400 4 Q500 56 600 4 Q700 56 800 4 Q900 56 1000 4"
          fill="none"
          stroke="rgba(246,196,83,.35)"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {BULBS.map((b, i) => (
        <span
          key={i}
          className="mk-anim mk-bulb absolute size-[6px] -translate-x-1/2 rounded-full"
          style={{
            left: `${b.left}%`,
            top: b.top,
            background: b.color,
            boxShadow: `0 0 10px 3px ${b.color}88`,
            animationDelay: `${b.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   2) FALLING CANVAS — snow + toys (idle ke baad start, hidden tab / off-screen pe pause)
   ════════════════════════════════════════════════════════════ */
function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function drawGift(c, [box, rib]) {
  c.fillStyle = box;
  rr(c, 18, 46, 60, 40, 5);
  c.fill();
  rr(c, 12, 34, 72, 16, 4);
  c.fill();
  c.fillStyle = "rgba(255,255,255,.2)";
  c.fillRect(14, 35, 68, 5);
  c.fillStyle = rib;
  c.fillRect(43, 34, 10, 52);
  c.strokeStyle = rib;
  c.lineWidth = 5;
  c.beginPath();
  c.ellipse(36, 26, 12, 8, -0.5, 0, Math.PI * 2);
  c.stroke();
  c.beginPath();
  c.ellipse(60, 26, 12, 8, 0.5, 0, Math.PI * 2);
  c.stroke();
  c.fillStyle = rib;
  c.beginPath();
  c.arc(48, 31, 5, 0, Math.PI * 2);
  c.fill();
}

function drawHat(c) {
  c.fillStyle = "#d62839";
  c.beginPath();
  c.moveTo(18, 70);
  c.quadraticCurveTo(24, 26, 66, 18);
  c.quadraticCurveTo(76, 42, 80, 70);
  c.closePath();
  c.fill();
  c.fillStyle = "#f6f8fb";
  rr(c, 12, 64, 76, 16, 8);
  c.fill();
  c.beginPath();
  c.arc(68, 18, 9, 0, Math.PI * 2);
  c.fill();
}

function drawStar(c) {
  c.fillStyle = GOLD;
  c.strokeStyle = GOLD;
  c.lineWidth = 5;
  c.lineJoin = "round";
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const r = i % 2 ? 19 : 40;
    const x = 48 + Math.cos(a) * r;
    const y = 50 + Math.sin(a) * r;
    if (i) c.lineTo(x, y);
    else c.moveTo(x, y);
  }
  c.closePath();
  c.fill();
  c.stroke();
}

function drawCane(c) {
  const path = () => {
    c.beginPath();
    c.moveTo(34, 90);
    c.lineTo(34, 38);
    c.arc(50, 38, 16, Math.PI, 0);
    c.lineTo(66, 50);
  };
  c.lineWidth = 12;
  c.lineCap = "round";
  c.strokeStyle = "#ffffff";
  path();
  c.stroke();
  c.lineCap = "butt";
  c.strokeStyle = "#d62839";
  c.setLineDash([7, 11]);
  path();
  c.stroke();
  c.setLineDash([]);
}

function drawBell(c) {
  c.fillStyle = GOLD;
  c.beginPath();
  c.moveTo(22, 68);
  c.quadraticCurveTo(26, 18, 48, 18);
  c.quadraticCurveTo(70, 18, 74, 68);
  c.closePath();
  c.fill();
  rr(c, 18, 64, 60, 10, 5);
  c.fill();
  c.fillStyle = "#b8862b";
  c.beginPath();
  c.arc(48, 80, 7, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "rgba(255,255,255,.35)";
  c.beginPath();
  c.ellipse(38, 40, 5, 14, 0.2, 0, Math.PI * 2);
  c.fill();
}

function drawOrnament(c, color) {
  c.fillStyle = GOLD;
  rr(c, 41, 14, 14, 12, 3);
  c.fill();
  const g = c.createRadialGradient(40, 46, 4, 48, 56, 32);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.25, color);
  g.addColorStop(1, color);
  c.fillStyle = g;
  c.beginPath();
  c.arc(48, 56, 28, 0, Math.PI * 2);
  c.fill();
}

function makeSprite(draw) {
  const c = document.createElement("canvas");
  c.width = c.height = 96;
  draw(c.getContext("2d"));
  return c;
}

function makeFlake(s, randomY) {
  const z = Math.random();
  const bokeh = z > 0.94;
  return {
    z,
    x: Math.random() * s.w,
    y: randomY ? Math.random() * s.h : -30,
    r: bokeh ? 9 + Math.random() * 10 : 1 + z * z * 4,
    v: bokeh ? 40 + Math.random() * 30 : 14 + z * 56,
    sway: 8 + z * 22,
    freq: 0.5 + Math.random() * 1.2,
    ph: Math.random() * Math.PI * 2,
    a: bokeh ? 0.1 : 0.3 + z * 0.6,
  };
}

function makeToy(s, randomY) {
  const z = Math.random();
  return {
    sp: Math.floor(Math.random() * s.toySprites.length),
    x: Math.random() * s.w,
    y: randomY ? Math.random() * s.h : -60,
    size: 20 + z * 24,
    v: 22 + z * 34,
    sway: 10 + z * 18,
    freq: 0.4 + Math.random() * 0.9,
    ph: Math.random() * Math.PI * 2,
    rot: Math.random() * Math.PI * 2,
    vr: (Math.random() - 0.5) * 1.1,
    a: 0.55 + z * 0.4,
  };
}

function FallingCanvas({ paused, lite }) {
  const canvasRef = useRef(null);
  const stateRef = useRef({ flakes: [], toys: [], w: 0, h: 0, sprite: null, toySprites: [] });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    const s = stateRef.current;

    // soft snow sprite
    const sp = document.createElement("canvas");
    sp.width = sp.height = 64;
    const sctx = sp.getContext("2d");
    const g = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.35, "rgba(255,255,255,.85)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    sctx.fillStyle = g;
    sctx.fillRect(0, 0, 64, 64);
    s.sprite = sp;

    // toy sprites (ek baar banate hain) — lite mode me nahi
    s.toySprites = lite
      ? []
      : [
          ...TOY_COLORS.map((col) => makeSprite((c) => drawGift(c, col))),
          makeSprite(drawHat),
          makeSprite(drawStar),
          makeSprite(drawCane),
          makeSprite(drawBell),
          makeSprite((c) => drawOrnament(c, "#d62839")),
          makeSprite((c) => drawOrnament(c, "#118ab2")),
        ];

    const resize = () => {
      const r = parent.getBoundingClientRect();
      if (!r.width) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      const widthChanged = Math.abs(r.width - s.w) > 1 || !s.flakes.length;
      s.w = r.width;
      s.h = r.height;
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      canvas.getContext("2d").setTransform(dpr, 0, 0, dpr, 0, 0);
      if (widthChanged) {
        const flakes = lite ? 16 : Math.round(Math.min(60, Math.max(24, r.width / 16)));
        const toys = lite ? 0 : r.width < 640 ? 5 : r.width < 1024 ? 8 : 11;
        s.flakes = Array.from({ length: flakes }, () => makeFlake(s, true));
        s.toys = Array.from({ length: toys }, () => makeToy(s, true));
      }
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(parent);
    return () => ro.disconnect();
  }, [lite]);

  useEffect(() => {
    if (paused) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const s = stateRef.current;
    let raf = 0;
    let last = performance.now();

    const tick = (t) => {
      raf = requestAnimationFrame(tick);
      if (t - last < 32) return; // ~30fps cap
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      const wind = Math.sin(t / 4000) * 14;
      ctx.clearRect(0, 0, s.w, s.h);

      for (let i = 0; i < s.flakes.length; i++) {
        const f = s.flakes[i];
        f.y += f.v * dt;
        f.x += (Math.cos((t / 1000) * f.freq + f.ph) * f.sway + wind * (0.4 + f.z)) * dt;
        if (f.y > s.h + 30 || f.x < -30 || f.x > s.w + 30) {
          const out = f.x < -30 || f.x > s.w + 30;
          s.flakes[i] = makeFlake(s, false);
          if (out) s.flakes[i].y = Math.random() * s.h;
          continue;
        }
        ctx.globalAlpha = f.a;
        ctx.drawImage(s.sprite, f.x - f.r * 2, f.y - f.r * 2, f.r * 4, f.r * 4);
      }

      for (let i = 0; i < s.toys.length; i++) {
        const o = s.toys[i];
        o.y += o.v * dt;
        o.x += (Math.cos((t / 1000) * o.freq + o.ph) * o.sway + wind * 0.6) * dt;
        o.rot += o.vr * dt;
        if (o.y > s.h + 60) {
          s.toys[i] = makeToy(s, false);
          continue;
        }
        ctx.globalAlpha = o.a;
        ctx.save();
        ctx.translate(o.x, o.y);
        ctx.rotate(o.rot);
        ctx.drawImage(s.toySprites[o.sp], -o.size / 2, -o.size / 2, o.size, o.size);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    };

    const onVis = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    document.addEventListener("visibilitychange", onVis);
    raf = requestAnimationFrame(tick);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      cancelAnimationFrame(raf);
    };
  }, [paused]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[15] h-full w-full"
    />
  );
}

/* ════════════════════════════════════════════════════════════
   3) BURST LAYER — confetti (on-demand: sirf burst ke time chalta hai)
   ════════════════════════════════════════════════════════════ */
function BurstLayer({ fxRef }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let raf = 0;
    let last = 0;
    let parts = [];

    const resize = () => {
      const r = parent.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(parent);

    const loop = (t) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let n = 0;
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        p.life -= dt;
        if (p.life <= 0) continue;
        p.vy += 820 * dt;
        p.vx *= 1 - 1.6 * dt;
        p.vy *= 1 - 0.6 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        ctx.globalAlpha = Math.min(1, p.life / (p.max * 0.45));
        const c = Math.cos(p.rot) * dpr;
        const s = Math.sin(p.rot) * dpr;
        ctx.setTransform(c, s, -s, c, p.x * dpr, p.y * dpr);
        ctx.fillStyle = p.color;
        if (p.round) {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.5, 0, 6.283);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6);
        }
        parts[n++] = p;
      }
      parts.length = n;
      ctx.globalAlpha = 1;
      if (n) {
        raf = requestAnimationFrame(loop);
      } else {
        raf = 0;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    fxRef.current = {
      burst(x, y, count = 30, power = 1) {
        for (let i = 0; i < count; i++) {
          const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.15;
          const sp = (180 + Math.random() * 260) * power;
          const life = 0.9 + Math.random() * 0.7;
          parts.push({
            x,
            y,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            rot: Math.random() * 6.283,
            vr: (Math.random() - 0.5) * 14,
            size: 4 + Math.random() * 5,
            life,
            max: life,
            color: CONFETTI[(Math.random() * CONFETTI.length) | 0],
            round: Math.random() < 0.3,
          });
        }
        if (parts.length > 160) parts.splice(0, parts.length - 160);
        if (!raf) {
          last = performance.now();
          raf = requestAnimationFrame(loop);
        }
      },
    };

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      fxRef.current = null;
    };
  }, [fxRef]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[45] h-full w-full"
    />
  );
}

/* ════════════════════════════════════════════════════════════
   4) GIFT ART — pure SVG + CSS (WebGL nahi, super light)
   ════════════════════════════════════════════════════════════ */
function GiftArt({ idx, st, Icon }) {
  const id = `mkg${idx}`;
  return (
    <span
      className="mk-anim mk-bobwrap relative block h-full w-full"
      style={{ animationDelay: `${-idx * 0.6}s` }}
    >
      <span className="mk-shake relative block h-full w-full">
        {/* andar ki roshni + rays */}
        <span
          aria-hidden="true"
          className="mk-glow pointer-events-none absolute left-[-18%] top-[-28%] block h-[120%] w-[136%] rounded-full"
          style={{ background: `radial-gradient(closest-side, ${st.glow}, transparent)` }}
        />
        <span
          aria-hidden="true"
          className="mk-anim mk-rays pointer-events-none absolute left-[-18%] top-[-30%] block h-[130%] w-[136%] rounded-full"
        />

        {/* service icon (box ke peeche se upar uthta hai) */}
        <span className="mk-icon absolute left-[28%] top-[26%] grid aspect-square w-[44%] place-items-center rounded-full">
          <Icon
            className="h-[52%] w-[52%]"
            strokeWidth={2.3}
            style={{ color: "var(--bg-main)" }}
            aria-hidden="true"
          />
        </span>

        {/* box body */}
        <svg
          viewBox="0 0 164 100"
          className="absolute bottom-[6%] left-[9%] z-[2] h-[50%] w-[82%] overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`${id}-w`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" style={{ stopColor: st.c1 }} />
              <stop offset="1" style={{ stopColor: st.c2 }} />
            </linearGradient>
            <linearGradient id={`${id}-r`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor={st.r1} />
              <stop offset=".5" stopColor={st.r2} />
              <stop offset="1" stopColor={st.r1} />
            </linearGradient>
            <linearGradient id={`${id}-s`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#000" stopOpacity=".32" />
              <stop offset=".3" stopColor="#000" stopOpacity="0" />
              <stop offset="1" stopColor="#000" stopOpacity=".22" />
            </linearGradient>
            <pattern id={`${id}-p`} width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="5" cy="5" r="1.6" fill="#fff" fillOpacity=".22" />
              <circle cx="15" cy="15" r="1.6" fill="#fff" fillOpacity=".22" />
            </pattern>
          </defs>
          <ellipse cx="82" cy="96" rx="74" ry="5" fill="#000" opacity=".3" />
          <rect x="0" y="0" width="164" height="92" rx="12" fill={`url(#${id}-w)`} />
          <rect x="0" y="0" width="164" height="92" rx="12" fill={`url(#${id}-p)`} />
          <rect x="68" y="0" width="28" height="92" fill={`url(#${id}-r)`} />
          <rect x="0" y="0" width="164" height="92" rx="12" fill={`url(#${id}-s)`} />
          <rect x="7" y="12" width="5" height="64" rx="2.5" fill="#fff" opacity=".16" />
        </svg>

        {/* lid + bow */}
        <svg
          viewBox="0 0 180 80"
          className="mk-lid absolute bottom-[51%] left-[5%] h-auto w-[90%] overflow-visible"
          aria-hidden="true"
        >
          <rect x="0" y="44" width="180" height="36" rx="10" fill={`url(#${id}-w)`} />
          <rect x="0" y="44" width="180" height="36" rx="10" fill={`url(#${id}-p)`} />
          <rect x="3" y="46" width="174" height="7" rx="3.5" fill="#fff" fillOpacity=".2" />
          <rect x="76" y="44" width="28" height="36" fill={`url(#${id}-r)`} />
          <path
            d="M90 44 C62 44 38 22 52 8 C68 -6 86 20 90 44Z"
            fill={`url(#${id}-r)`}
            stroke="rgba(0,0,0,.25)"
            strokeWidth="1.2"
          />
          <path
            d="M90 44 C118 44 142 22 128 8 C112 -6 94 20 90 44Z"
            fill={`url(#${id}-r)`}
            stroke="rgba(0,0,0,.25)"
            strokeWidth="1.2"
          />
          <ellipse cx="90" cy="46" rx="10" ry="8" fill={st.r1} stroke="rgba(0,0,0,.25)" strokeWidth="1.2" />
        </svg>
      </span>
    </span>
  );
}

/* ════════════════════════════════════════════════════════════
   5) OFFER BADGE — gold starburst seal
   ════════════════════════════════════════════════════════════ */
function OfferBadge({ reduce }) {
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, scale: 0.5, rotate: -20 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      transition={{ type: "spring", stiffness: 90, damping: 13, delay: 0.5 }}
      className="relative size-[132px] sm:size-[170px] lg:size-[clamp(170px,31svh,240px)]"
    >
      <div className="mk-anim mk-float absolute inset-0">
        <div
          aria-hidden="true"
          className="absolute -inset-8 rounded-full"
          style={{
            background:
              "radial-gradient(closest-side, rgba(246,196,83,.32), rgba(246,196,83,.08) 65%, transparent)",
          }}
        />

        {/* rotating text ring */}
        <svg
          viewBox="0 0 200 200"
          className="mk-anim mk-spin absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <path id="mk-seal-ring" d="M100 100 m-90 0 a90 90 0 1 1 180 0 a90 90 0 1 1 -180 0" />
          </defs>
          <text fill={GOLD} fontSize="11" fontWeight="700">
            <textPath href="#mk-seal-ring" textLength="560" lengthAdjust="spacing">
              CHRISTMAS EVE SPECIAL • ON ALL SERVICES • LIMITED TIME •
            </textPath>
          </text>
        </svg>

        {/* starburst + content */}
        <svg
          viewBox="0 0 200 200"
          className="absolute inset-0 h-full w-full"
          role="img"
          aria-label="30 percent off on all services"
        >
          <defs>
            <linearGradient id="mk-star-g" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fff1a8" />
              <stop offset=".55" stopColor="#f6c453" />
              <stop offset="1" stopColor="#d9962a" />
            </linearGradient>
            <radialGradient id="mk-core-g" cx=".3" cy=".25" r=".9">
              <stop offset="0" style={{ stopColor: "var(--blue-1)" }} />
              <stop offset=".75" style={{ stopColor: "var(--bg-main)" }} />
            </radialGradient>
            <linearGradient id="mk-num-g" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="1" stopColor="#ffe08a" />
            </linearGradient>
          </defs>
          <path d={STAR_PATH} fill="url(#mk-star-g)" />
          <circle cx="100" cy="100" r="60" fill="url(#mk-core-g)" stroke="rgba(255,241,168,.9)" strokeWidth="1.5" />
          <circle cx="100" cy="100" r="54" fill="none" stroke={GOLD} strokeOpacity=".5" strokeWidth=".8" strokeDasharray="2 3" />
          <text x="94" y="112" textAnchor="middle" fontSize="50" fontWeight="900" fill="url(#mk-num-g)">
            30
          </text>
          <text x="128" y="94" textAnchor="middle" fontSize="20" fontWeight="900" fill="url(#mk-num-g)">
            %
          </text>
          <text x="100" y="131" textAnchor="middle" fontSize="16" fontWeight="800" letterSpacing="7" fill={GOLD}>
            OFF
          </text>
          <text x="100" y="146" textAnchor="middle" fontSize="6.5" fontWeight="700" letterSpacing="2.2" style={{ fill: "var(--white)" }}>
            ALL SERVICES
          </text>
        </svg>

        {/* shine sweep */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-[14%] overflow-hidden rounded-full">
          <div
            className="mk-anim mk-shine absolute inset-y-0 left-0 w-1/3"
            style={{
              background: "linear-gradient(90deg, transparent, rgba(255,255,255,.55), transparent)",
            }}
          />
        </div>

        {/* sparkles */}
        {[
          ["6%", "14%", "0s", 14],
          ["88%", "22%", ".7s", 11],
          ["80%", "88%", "1.3s", 13],
        ].map(([l, t, d, s], i) => (
          <svg
            key={i}
            viewBox="0 0 24 24"
            width={s}
            height={s}
            aria-hidden="true"
            className="mk-anim mk-twinkle absolute"
            style={{ left: l, top: t, animationDelay: d }}
          >
            <path d="M12 0 L14.5 9.5 L24 12 L14.5 14.5 L12 24 L9.5 14.5 L0 12 L9.5 9.5Z" fill="#fff6c8" />
          </svg>
        ))}
      </div>
    </motion.div>
  );
}

/* ════════════════════════════════════════════════════════════
   6) COUNTDOWN — badge ke neeche (right side)
   ════════════════════════════════════════════════════════════ */
function Countdown() {
  const [left, setLeft] = useState(() => OFFER_END - Date.now());
  useEffect(() => {
    const id = setInterval(() => setLeft(OFFER_END - Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  if (!(left > 0)) return null;
  const s = Math.floor(left / 1000);
  const parts = [
    ["Days", Math.floor(s / 86400)],
    ["Hrs", Math.floor((s % 86400) / 3600)],
    ["Min", Math.floor((s % 3600) / 60)],
    ["Sec", s % 60],
  ];
  return (
    <div
      className="mk-glass rounded-2xl px-3 py-2.5 text-center"
      role="timer"
      aria-label="Offer ends in"
    >
      <div className="mk-muted mb-1.5 text-[10px] font-semibold uppercase tracking-[0.22em]">
        Offer ends in
      </div>
      <div className="flex justify-center gap-1.5">
        {parts.map(([l, v]) => (
          <div
            key={l}
            className="min-w-[48px] rounded-lg border border-[rgba(246,196,83,.3)] bg-[rgba(0,0,0,.28)] px-2 py-1.5"
          >
            <div className="mk-white text-lg font-extrabold leading-none tabular-nums">
              {String(v).padStart(2, "0")}
            </div>
            <div className="mt-1 text-[8px] uppercase tracking-[0.18em]" style={{ color: GOLD }}>
              {l}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   7) SANTA — gilded silhouette sleigh (right se left, sirf EK baar)
   ════════════════════════════════════════════════════════════ */
const SIL = "#13293a";
const RIM = "#f6c453";

function Reindeer({ rudolph = false, delay = "0s" }) {
  const rim = { stroke: RIM, strokeOpacity: 0.85, strokeWidth: 1.1 };
  return (
    <g className="mk-anim mk-bob" style={{ animationDelay: delay }}>
      <g className="mk-anim mk-leg-b" style={{ transformOrigin: "112px 58px" }}>
        <path d="M112 58 L134 80 L148 90" stroke={SIL} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
      <g className="mk-anim mk-leg-a" style={{ transformOrigin: "104px 58px" }}>
        <path d="M104 60 L120 84 L116 100" stroke={SIL} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
      <g className="mk-anim mk-leg-a" style={{ transformOrigin: "64px 58px" }}>
        <path d="M64 60 L42 72 L26 78" stroke={SIL} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
      <g className="mk-anim mk-leg-b" style={{ transformOrigin: "72px 58px" }}>
        <path d="M72 62 L58 84 L60 100" stroke={SIL} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>
      <path d="M126 38 Q138 30 136 44 Q131 49 126 46 Z" fill={SIL} {...rim} />
      <ellipse cx="86" cy="48" rx="42" ry="20" fill={SIL} {...rim} />
      <g stroke={RIM} strokeOpacity=".8" strokeWidth="1.8" strokeLinecap="round" fill="none">
        <path d="M38 8 C42 -4 50 -12 52 -22" />
        <path d="M44 -4 C40 -8 38 -12 38 -18" />
        <path d="M47 -10 C54 -12 58 -16 60 -22" />
      </g>
      <path d="M54 34 C46 26 38 20 30 16 L20 30 C30 34 38 46 52 60 Z" fill={SIL} {...rim} />
      <path d="M34 12 C26 8 14 14 7 26 C5 31 9 35 15 34 C23 33 31 27 36 22 Z" fill={SIL} {...rim} />
      <path d="M34 12 L41 1 L45 14 Z" fill={SIL} {...rim} />
      {rudolph && (
        <circle className="mk-anim mk-pulse" cx="7" cy="29" r="15" fill="url(#mk-nose-glow)" />
      )}
      {rudolph && <circle cx="7" cy="29" r="3.6" fill="#ff3b3b" />}
    </g>
  );
}

function SantaSleigh({ sackRef }) {
  const rim = { stroke: RIM, strokeOpacity: 0.85, strokeWidth: 1.1 };
  return (
    <svg
      viewBox={`0 0 ${SANTA_VB_W} 270`}
      className="block h-auto w-full overflow-visible"
      role="presentation"
    >
      <defs>
        <radialGradient id="mk-nose-glow">
          <stop offset="0" stopColor="#ff4d4d" stopOpacity=".95" />
          <stop offset="1" stopColor="#ff4d4d" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="mk-lantern">
          <stop offset="0" stopColor="#ffe9a8" stopOpacity=".95" />
          <stop offset="1" stopColor="#ffb84d" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="mk-trail-g" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={GOLD} stopOpacity=".75" />
          <stop offset="1" stopColor={GOLD} stopOpacity="0" />
        </linearGradient>
        <linearGradient id="mk-sleigh-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#173a52" />
          <stop offset="1" stopColor="#0a1a26" />
        </linearGradient>
      </defs>

      {/* glitter trail */}
      <path d="M592 150 C660 164 760 138 890 118" stroke="url(#mk-trail-g)" strokeWidth="14" strokeLinecap="round" fill="none" opacity=".55" />
      <path d="M592 158 C660 172 760 150 890 136" stroke="url(#mk-trail-g)" strokeWidth="5" strokeLinecap="round" fill="none" opacity=".7" />
      {TRAIL.map((p, i) => (
        <circle
          key={i}
          className="mk-anim mk-trail"
          cx={p.cx}
          cy={p.cy}
          r={p.r}
          fill="#fff6c8"
          style={{ animationDelay: `${p.d}s` }}
        />
      ))}

      {/* reindeer */}
      <g transform="translate(128 64) scale(.9)">
        <Reindeer delay="-.35s" />
      </g>
      <g transform="translate(6 52) scale(.95)">
        <Reindeer rudolph />
      </g>

      {/* traces + reins */}
      <path d="M63 111 Q125 104 182 120" stroke={RIM} strokeOpacity=".6" strokeWidth="1.2" fill="none" />
      <path d="M182 120 Q240 128 292 152" stroke={RIM} strokeOpacity=".6" strokeWidth="1.2" fill="none" />

      {/* sleigh back rest */}
      <path d="M574 128 C580 108 578 92 566 84 L548 84 C552 100 552 114 548 128 Z" fill="#0e2536" {...rim} />

      {/* SACK */}
      <g ref={sackRef}>
        <path d="M548 50 C540 52 536 60 532 68 C512 84 506 114 520 132 L584 134 C598 112 592 84 568 68 C564 60 556 52 548 50 Z" fill="#3a2814" {...rim} />
        <path d="M534 64 Q548 74 566 64" stroke={RIM} strokeOpacity=".9" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M548 70 C546 80 540 84 538 92 M548 70 C552 82 560 84 562 94" stroke={RIM} strokeOpacity=".8" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        <path d="M526 120 Q552 130 580 120" stroke={RIM} strokeOpacity=".5" strokeWidth="1" strokeDasharray="4 3" fill="none" />
      </g>

      {/* SANTA */}
      <path d="M436 140 C436 106 454 90 480 90 C506 90 512 112 510 140 Z" fill="#8f1220" {...rim} />
      <path d="M436 140 C436 108 452 92 470 90" stroke="#e9eff5" strokeWidth="6" strokeLinecap="round" fill="none" />
      <path d="M438 106 Q474 114 510 104 L510 111 Q474 121 438 113 Z" fill="#0b141b" />
      <rect x="464" y="105" width="13" height="12" rx="2" fill={GOLD} />
      <path d="M474 100 Q452 104 430 102" stroke="#8f1220" strokeWidth="12" strokeLinecap="round" fill="none" />
      <path d="M438 102 L432 102" stroke="#e9eff5" strokeWidth="13" strokeLinecap="round" />
      <circle cx="422" cy="102" r="6" fill="#0b141b" />
      <circle cx="478" cy="70" r="15" fill="#e8b79e" />
      <path d="M492 66 C500 74 498 84 494 90" stroke="#e9eff5" strokeWidth="8" strokeLinecap="round" fill="none" />
      <circle cx="463" cy="73" r="3" fill="#d98b7a" />
      <circle cx="468" cy="67" r="1.7" fill="#14202a" />
      <path d="M462 76 C455 96 470 114 488 116 C504 112 508 94 496 78 C490 86 474 86 462 76 Z" fill="#eef3f8" />
      <path d="M462 74 C456 78 458 86 466 86 C474 86 480 80 482 76 Q472 80 462 74 Z" fill="#fff" />
      <path d="M462 62 C464 44 484 36 500 46 C514 54 520 72 516 90 C508 76 500 68 494 62 Z" fill="#8f1220" {...rim} />
      <path d="M461 60 Q478 70 497 58 L499 66 Q478 80 460 68 Z" fill="#f3f6f9" />
      <circle cx="516" cy="92" r="8" fill="#f3f6f9" />

      {/* sleigh body */}
      <path d="M300 128 L574 128 C576 160 566 190 540 200 L336 200 C316 198 304 184 300 160 Z" fill="url(#mk-sleigh-g)" {...rim} />
      <path d="M298 128 L576 128" stroke={RIM} strokeWidth="3.5" strokeLinecap="round" />
      <path d="M318 160 L560 160" stroke={RIM} strokeOpacity=".7" strokeWidth="1.4" />
      <path d="M318 170 L560 170" stroke={RIM} strokeOpacity=".5" strokeWidth="1" strokeDasharray="3 5" />
      <path d="M300 128 C282 124 270 112 276 98 C280 90 290 90 292 98" stroke={RIM} strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <circle cx="292" cy="98" r="22" fill="url(#mk-lantern)" />
      <circle cx="292" cy="98" r="3.5" fill="#ffe9a8" />
      <path d="M350 200 L350 230 M510 200 L510 230" stroke={RIM} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M282 222 C300 230 330 230 350 230 L520 230 C560 230 580 214 590 196" stroke={RIM} strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <path d="M282 222 C268 222 262 208 270 200" stroke={RIM} strokeWidth="3" strokeLinecap="round" fill="none" />

      {/* reins */}
      <path d="M418 102 Q300 72 180 76 Q110 78 66 106" stroke={RIM} strokeOpacity=".7" strokeWidth="1.2" fill="none" />
    </svg>
  );
}

/* ════════════════════════════════════════════════════════════
   8) MAIN HERO
   ════════════════════════════════════════════════════════════ */
export default function ChristmasHero() {
  const reduce = useReducedMotion();
  const navigate = useNavigate();
  const rootRef = useRef(null);
  const santaRef = useRef(null);
  const sackRef = useRef(null);
  const listRef = useRef(null);
  const fxRef = useRef(null);
  const closeT = useRef(0);
  const lastPtr = useRef("mouse");

  const [lite] = useState(detectLite);
  const intro = !reduce; // entrance animations
  const santaMode = intro && !lite; // Santa sirf capable devices pe

  const [inView, setInView] = useState(true);
  const [fxOn, setFxOn] = useState(false); // snow canvas idle ke baad
  const [santaGone, setSantaGone] = useState(false);
  const [ready, setReady] = useState(false); // gifts land hone ke baad interaction
  const [active, setActive] = useState(-1); // kaunsa gift khula hai

  /* snow canvas ko idle time pe start karo (LCP / TBT safe) */
  useEffect(() => {
    if (reduce) return;
    const hasRIC = "requestIdleCallback" in window;
    const id = hasRIC
      ? window.requestIdleCallback(() => setFxOn(true), { timeout: 1200 })
      : setTimeout(() => setFxOn(true), 500);
    return () => (hasRIC ? window.cancelIdleCallback(id) : clearTimeout(id));
  }, [reduce]);

  /* — Santa + gifts entrance — */
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const drops = gsap.utils.toArray("[data-drop]", root);
    const squashes = gsap.utils.toArray("[data-squash]", root);

    let tl;
    let ctx;
    let idleId;
    let safety;
    let disposed = false;
    const hasRIC = "requestIdleCallback" in window;

    const io = new IntersectionObserver(
      ([entry]) => {
        const vis = entry.isIntersecting;
        root.dataset.inview = String(vis);
        setInView(vis);
        tl && tl.paused(!vis);
      },
      { threshold: 0.05 }
    );
    io.observe(root);

    if (!intro) {
      setReady(true);
      return () => io.disconnect();
    }

    const showAll = () => gsap.set(drops, { autoAlpha: 1, x: 0, y: 0, scale: 1, rotation: 0 });

    const heroW = root.clientWidth;
    const D = heroW < 640 ? 3.4 : heroW < 1024 ? 4.2 : 4.8; // Santa speed (fast)

    const start = () => {
      if (disposed) return;

      ctx = gsap.context(() => {
        // Lite mode: Santa nahi, gifts seedha pop-in
        if (!santaMode) {
          gsap.fromTo(
            drops,
            { y: 48, scale: 0.5, autoAlpha: 0 },
            {
              y: 0,
              scale: 1,
              autoAlpha: 1,
              duration: 0.7,
              ease: "back.out(1.8)",
              stagger: 0.08,
              delay: 0.1,
              onComplete: () => setReady(true),
            }
          );
          return;
        }

        const santa = santaRef.current;
        const sack = sackRef.current;
        if (!santa || !sack) {
          showAll();
          setReady(true);
          return;
        }

        const heroH = root.clientHeight;
        const rootRect = root.getBoundingClientRect();
        const sw = santa.offsetWidth;
        const startX = heroW + 40;
        const endX = -sw - 60;
        const travel = startX - endX;
        const dip = Math.min(heroH * 0.12, 130);
        const sackX = sw * (SACK_CX / SANTA_VB_W);

        gsap.set(santa, { x: startX, y: 0, rotation: 0, autoAlpha: 1, force3D: true });
        gsap.set(sack, { transformBox: "fill-box", transformOrigin: "50% 100%" });

        let landed = 0;
        const onLanded = () => {
          landed += 1;
          if (landed >= drops.length) setReady(true);
        };

        const dropOne = (i) => {
          const el = drops[i];
          const sq = squashes[i];
          if (!el) return;

          const sr = sack.getBoundingClientRect();
          const gr = el.getBoundingClientRect();
          const rr0 = root.getBoundingClientRect();
          const gx = gr.left + gr.width / 2;
          const gy = gr.top + gr.height / 2;
          const dx = sr.left + sr.width / 2 - gx;
          const dy = Math.min(sr.top + sr.height * 0.65 - gy, -90);
          const hx = gx - rr0.left;
          const hy = gy - rr0.top + gr.height * 0.3;
          const dur = gsap.utils.random(1.0, 1.3);

          gsap.fromTo(
            sack,
            { scaleX: 1.08, scaleY: 0.86 },
            { scaleX: 1, scaleY: 1, duration: 0.6, ease: "elastic.out(1,0.35)" }
          );

          gsap.set(el, { x: dx, y: dy, scale: 0.2, rotation: gsap.utils.random(-45, 45), autoAlpha: 1 });
          gsap
            .timeline()
            .to(el, { x: 0, duration: dur * 0.9, ease: "power2.out" }, 0)
            .to(el, { y: 0, duration: dur, ease: "bounce.out" }, 0)
            .to(el, { scale: 1, duration: 0.6, ease: "back.out(1.8)" }, 0)
            .to(el, { rotation: 0, duration: dur * 0.85, ease: "power2.out" }, 0)
            .call(
              () => {
                fxRef.current && fxRef.current.burst(hx, hy, 24, 0.85);
                sq &&
                  gsap.fromTo(
                    sq,
                    { scaleX: 1.16, scaleY: 0.82 },
                    { scaleX: 1, scaleY: 1, duration: 0.7, ease: "elastic.out(1,0.4)", transformOrigin: "50% 100%" }
                  );
              },
              null,
              dur * 0.364
            )
            .call(onLanded, null, dur);
        };

        tl = gsap.timeline({ delay: 0.1, onComplete: () => setSantaGone(true) });
        tl.to(santa, { x: endX, duration: D, ease: "none" }, 0)
          .to(santa, { y: dip, duration: D / 2, ease: "sine.inOut", yoyo: true, repeat: 1 }, 0)
          .fromTo(santa, { rotation: -4 }, { rotation: 3, duration: D, ease: "sine.inOut" }, 0);

        drops.forEach((el, i) => {
          const r = el.getBoundingClientRect();
          const cx = r.left + r.width / 2;
          const xAtDrop = cx - rootRect.left - sackX;
          const rowBias = ((r.top - rootRect.top) / heroH) * 0.25;
          const t = gsap.utils.clamp(0.2, D - 0.4, ((startX - xAtDrop) / travel) * D + rowBias);
          tl.call(() => ctx.add(() => dropOne(i)), null, t);
        });

        if (root.dataset.inview === "false") tl.paused(true);
      }, root);

      // kuch bhi atke to gifts zaroor dikhne chahiye (aur Santa bhi hat jaaye)
      safety = setTimeout(() => {
        if (disposed) return;
        tl && tl.kill();
        showAll();
        setSantaGone(true);
        setReady(true);
      }, (santaMode ? D + 4 : 3) * 1000);
    };

    // thoda sa hi wait: main thread free hote hi start (Santa jaldi aaye)
    idleId = hasRIC
      ? window.requestIdleCallback(start, { timeout: 150 })
      : setTimeout(start, 60);

    return () => {
      disposed = true;
      if (hasRIC) window.cancelIdleCallback(idleId);
      else clearTimeout(idleId);
      clearTimeout(safety);
      io.disconnect();
      tl && tl.kill();
      ctx && ctx.revert();
    };
  }, [intro, santaMode]);

  /* gift khulte hi confetti */
  useEffect(() => {
    if (active < 0 || reduce) return;
    const root = rootRef.current;
    const id = setTimeout(() => {
      const el = root && root.querySelectorAll("[data-slot]")[active];
      if (!el || !fxRef.current) return;
      const r = el.getBoundingClientRect();
      const rr0 = root.getBoundingClientRect();
      fxRef.current.burst(r.left + r.width / 2 - rr0.left, r.top + r.height * 0.3 - rr0.top, 22, 0.8);
    }, 180);
    return () => clearTimeout(id);
  }, [active, reduce]);

  /* bahar tap / Esc se gift band */
  useEffect(() => {
    if (!ready) return;
    const onDown = (e) => {
      if (listRef.current && !listRef.current.contains(e.target)) setActive(-1);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setActive(-1);
    };
    document.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [ready]);

  useEffect(() => () => clearTimeout(closeT.current), []);

  const openGift = (i) => {
    clearTimeout(closeT.current);
    setActive(i);
  };
  const closeGift = (i) => {
    clearTimeout(closeT.current);
    closeT.current = setTimeout(() => setActive((a) => (a === i ? -1 : a)), 140);
  };

  const onGiftClick = (e, i) => {
    if (!ready) return;
    // touch / pen: toggle. mouse + keyboard: pehle khulta hai, dobara click/Enter = service page
    const touch = lastPtr.current !== "mouse" && e.detail > 0;
    if (touch) {
      setActive((a) => (a === i ? -1 : i));
    } else if (active === i) {
      navigate(SERVICES[i].href);
    } else {
      setActive(i);
    }
  };

  const onTilt = (e) => {
    if (e.pointerType !== "mouse" || reduce) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--ry", `${(px * 16).toFixed(1)}deg`);
    el.style.setProperty("--rx", `${(-py * 14).toFixed(1)}deg`);
  };
  const resetTilt = (e) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  };

  /* text entrance */
  const wordsParent = {
    hidden: {},
    show: { transition: { staggerChildren: 0.055, delayChildren: 0.15 } },
  };
  const word = {
    hidden: { y: "110%", opacity: 0 },
    show: { y: 0, opacity: 1, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } },
  };
  const fadeUp = (delay) => ({
    initial: reduce ? false : { opacity: 0, y: 22 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] },
  });

  return (
    <section
      ref={rootRef}
      data-inview="true"
      aria-labelledby="mk-xmas-title"
      className="relative isolate flex min-h-[100svh] w-full flex-col overflow-hidden"
      style={{ background: "var(--bg-main)", color: "var(--white)" }}
    >
      <style>{CSS}</style>

      {/* ── BACKGROUND ─────────────────────────────── */}
      <img
        src={BG_IMAGE}
        alt=""
        aria-hidden="true"
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 -z-30 h-full w-full object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20"
        style={{
          background:
            "linear-gradient(90deg, color-mix(in srgb, var(--bg-main) 58%, transparent) 0%, color-mix(in srgb, var(--bg-main) 16%, transparent) 55%, transparent 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-20 h-2/5"
        style={{
          background:
            "linear-gradient(0deg, color-mix(in srgb, var(--bg-main) 62%, transparent), transparent)",
        }}
      />

      <Lights />
      {!reduce && fxOn && <FallingCanvas paused={!inView} lite={lite} />}
      {!reduce && <BurstLayer fxRef={fxRef} />}

      {/* ── SANTA (ek baar, phir DOM se hat jaata hai) ── */}
      {santaMode && !santaGone && (
        <div
          ref={santaRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-[9%] z-30 w-[330px] will-change-transform sm:w-[470px] lg:w-[640px]"
          style={{ visibility: "hidden" }}
        >
          <div
            className="absolute -inset-x-6 -inset-y-10 -z-10 rounded-full"
            style={{
              background:
                "radial-gradient(closest-side, rgba(255,236,190,.32), rgba(255,200,120,.1) 60%, transparent)",
            }}
          />
          <SantaSleigh sackRef={sackRef} />
        </div>
      )}

      {/* ── CONTENT ────────────────────────────────── */}
      <div className="relative z-20 mx-auto flex w-full max-w-7xl flex-1 flex-col px-5 pb-5 pt-24 sm:px-8 lg:pt-24">
        <div className="grid flex-1 items-center gap-6 lg:grid-cols-12">
          {/* copy */}
          <div className="lg:col-span-7">
            <motion.div
              {...fadeUp(0.05)}
              className="mk-glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm"
            >
              <Gift size={15} style={{ color: GOLD }} />
              <span>Christmas Eve Special</span>
              <span className="mk-chip rounded-full px-2 py-0.5 text-[11px] font-extrabold tracking-wide">
                30% OFF
              </span>
            </motion.div>

            {/* h1: tumhara global style (Merriweather + clamp) hi use hota hai */}
            <motion.h1
              id="mk-xmas-title"
              variants={wordsParent}
              initial={reduce ? false : "hidden"}
              animate="show"
              className="mt-4 [filter:drop-shadow(0_4px_18px_rgba(0,0,0,.6))]"
              style={{ color: "var(--white)" }}
            >
              {TITLE_WORDS.map(({ w, hl }, i) => (
                <span
                  key={i}
                  className="-mb-[0.14em] mr-[0.22em] inline-block overflow-hidden pb-[0.14em] align-bottom"
                >
                  <motion.span
                    variants={word}
                    className={hl ? "mk-goldtext inline-block" : "inline-block"}
                  >
                    {w}
                  </motion.span>
                </span>
              ))}
            </motion.h1>

            <motion.p
              {...fadeUp(0.55)}
              className="mt-3 max-w-xl text-base sm:text-lg [text-shadow:0_2px_14px_rgba(0,0,0,.6)]"
              style={{ color: "var(--white)", opacity: 0.9 }}
            >
              MakeOlix is gifting you 30% off on SEO, performance marketing, web development, local
              SEO, ecommerce and social media. Unwrap a gift below and lock in your offer.
            </motion.p>

            <motion.div {...fadeUp(0.7)} className="mt-5 flex flex-wrap items-center gap-4">
              <Button href="/contact">Claim 30% Off</Button>
              <Button href="/services" variant="outline">
                Explore Services
              </Button>
            </motion.div>
          </div>

          {/* offer badge + countdown (right side) */}
          <div className="flex flex-col items-center gap-3 lg:col-span-5 lg:justify-self-end lg:pr-6">
            <OfferBadge reduce={reduce} />
            <motion.div {...fadeUp(0.9)}>
              <Countdown />
            </motion.div>
          </div>
        </div>

        {/* services — gifts yahan land hote hain (ab ek hi view me).
            Hover (desktop) / tap (mobile) -> gift khulta hai -> service card pop hota hai */}
        <ul
          ref={listRef}
          className="mt-6 grid grid-cols-3 gap-x-3 gap-y-8 sm:grid-cols-6 sm:gap-y-4 lg:mt-3 lg:px-10"
        >
          {SERVICES.map(({ title, Icon, href, desc }, i) => {
            const open = ready && active === i;
            return (
              <li
                key={title}
                className={`relative list-none ${open ? "z-40" : "z-0"}`}
                onPointerEnter={(e) => {
                  if (ready && e.pointerType === "mouse") openGift(i);
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType === "mouse") closeGift(i);
                }}
              >
                {/* service card (gift ke upar) */}
                <div
                  className={`absolute inset-x-0 bottom-full z-40 flex pb-7 ${POP_ALIGN[i]} ${
                    open ? "pointer-events-auto" : "pointer-events-none"
                  }`}
                >
                  <Link
                    to={href}
                    tabIndex={open ? 0 : -1}
                    aria-hidden={!open}
                    aria-label={`${title} — 30% off`}
                    onClick={() => setActive(-1)}
                    className={`mk-card group block w-[206px] origin-bottom rounded-2xl p-3.5 text-left shadow-[0_18px_40px_rgba(0,0,0,.5)] transition-[transform,opacity] duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6c453] sm:w-[224px] ${
                      open
                        ? "translate-y-0 scale-100 opacity-100"
                        : "translate-y-4 scale-50 opacity-0"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[rgba(246,196,83,.15)] ring-1 ring-[rgba(246,196,83,.45)]">
                        <Icon size={18} style={{ color: GOLD }} aria-hidden="true" />
                      </span>
                      <span className="mk-white text-[13px] font-bold leading-tight">{title}</span>
                    </span>
                    <span className="mk-muted mt-2 block text-[11.5px] leading-snug">{desc}</span>
                    <span className="mt-3 flex items-center justify-between">
                      <span className="mk-chip rounded-full px-2.5 py-1 text-[10px] font-extrabold tracking-wide">
                        30% OFF
                      </span>
                      <span
                        className="inline-flex items-center gap-1 text-[11px] font-semibold"
                        style={{ color: GOLD }}
                      >
                        Explore
                        <ArrowUpRight
                          size={13}
                          className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        />
                      </span>
                    </span>
                  </Link>
                </div>

                {/* gift */}
                <div
                  data-drop
                  className="mx-auto w-[80px] sm:w-[96px] lg:w-[clamp(84px,15svh,118px)]"
                  style={{ opacity: intro ? 0 : 1 }}
                >
                  <div data-squash>
                    <button
                      type="button"
                      data-slot
                      data-open={open ? "true" : "false"}
                      aria-expanded={open}
                      aria-label={`${title} — open gift`}
                      onPointerDown={(e) => {
                        lastPtr.current = e.pointerType || "mouse";
                      }}
                      onClick={(e) => onGiftClick(e, i)}
                      onPointerMove={onTilt}
                      onPointerLeave={resetTilt}
                      style={{ "--dir": i % 2 ? -1 : 1 }}
                      className="mk-gift relative block aspect-square w-full cursor-pointer overflow-visible rounded-2xl bg-transparent outline-none [-webkit-tap-highlight-color:transparent] [touch-action:manipulation] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f6c453]"
                    >
                      <GiftArt idx={i} st={GIFT_STYLES[i % GIFT_STYLES.length]} Icon={Icon} />
                    </button>
                  </div>
                </div>

                {/* hamesha dikhne wala service naam (real link) */}
                <Link
                  to={href}
                  onClick={() => setActive(-1)}
                  className={`mk-white mt-1.5 block px-1 text-center text-[11px] font-semibold leading-snug transition-[opacity,color] duration-500 hover:!text-[#f6c453] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6c453] sm:text-xs [text-shadow:0_2px_10px_rgba(0,0,0,.75)] ${
                    ready ? "opacity-95" : "opacity-0"
                  }`}
                >
                  {title}
                </Link>
              </li>
            );
          })}
        </ul>

        <motion.p
          initial={false}
          animate={{ opacity: ready ? 0.8 : 0 }}
          transition={{ duration: 0.6 }}
          className="mk-white mt-2 text-center text-xs [text-shadow:0_2px_10px_rgba(0,0,0,.7)]"
        >
          <span className="hidden sm:inline">Hover on a gift to unwrap a service — click to open it</span>
          <span className="sm:hidden">Tap a gift to unwrap a service</span>
        </motion.p>
      </div>
    </section>
  );
}