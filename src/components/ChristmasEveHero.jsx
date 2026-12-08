import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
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
const BG_IMAGE = "/christmas%20eve.jpg";

// Har service ka apna page link yahan daalo
const SERVICES = [
  { title: "SEO", Icon: Search, href: "/services" },
  { title: "Performance Marketing", Icon: Megaphone, href: "/services" },
  { title: "Website Design & Development", Icon: MonitorSmartphone, href: "/services" },
  { title: "Local SEO Services", Icon: MapPin, href: "/services" },
  { title: "Ecommerce Development", Icon: ShoppingCart, href: "/services" },
  { title: "Social Media Marketing", Icon: Share2, href: "/services" },
];

// Mobile (3 columns) me popup screen se bahar na jaaye: left col -> left align, right col -> right align
const POP_ALIGN = [
  "justify-start sm:justify-center",
  "justify-center",
  "justify-end sm:justify-center",
];

const TITLE_WORDS = [
  { w: "30%", hl: true },
  { w: "Off", hl: true },
  { w: "on" },
  { w: "All" },
  { w: "Our" },
  { w: "Services" },
];

const GOLD = "#f6c453";

// Santa SVG geometry (sack ka x, drop position nikalne ke liye)
const SANTA_VB_W = 900;
const SACK_CX = 552;

// 3D gift styles
const GIFT_STYLES = [
  { wrap: "#8f1220", accent: "#f6c453", ribbon: "gold" },
  { wrap: "#0f5a3a", accent: "#f6c453", ribbon: "gold" },
  { wrap: "#00509d", accent: "#cfe9ff", ribbon: "silver" },
  { wrap: "#f1ece0", accent: "#c9a24a", ribbon: "red" },
  { wrap: "#0a2c4a", accent: "#f6c453", ribbon: "gold" },
  { wrap: "#a81c2a", accent: "#ffffff", ribbon: "silver" },
];

// Background me girne wale gift colors [box, ribbon]
const TOY_COLORS = [
  ["#d62839", "#f6c453"],
  ["#0f7a4a", "#f6c453"],
  ["#1f6fd1", "#e3e9f0"],
  ["#f1ece0", "#d62839"],
];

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

/* ════════════════════════════════════════════════════════════
   SCOPED CSS
   ════════════════════════════════════════════════════════════ */
const CSS = `
@keyframes mk-bulb{0%,100%{opacity:.45}50%{opacity:1}}
@keyframes mk-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
@keyframes mk-gallop-a{from{transform:rotate(-15deg)}to{transform:rotate(15deg)}}
@keyframes mk-gallop-b{from{transform:rotate(15deg)}to{transform:rotate(-15deg)}}
@keyframes mk-pulse{0%,100%{opacity:.55;transform:scale(.9)}50%{opacity:1;transform:scale(1.25)}}
@keyframes mk-trail{0%{opacity:0;transform:translateX(0) scale(.4)}30%{opacity:1}100%{opacity:0;transform:translateX(80px) scale(1)}}

.mk-bulb{animation:mk-bulb 2.4s ease-in-out infinite}
.mk-bob{animation:mk-bob .7s ease-in-out infinite}
.mk-leg-a{animation:mk-gallop-a .7s ease-in-out infinite alternate}
.mk-leg-b{animation:mk-gallop-b .7s ease-in-out infinite alternate}
.mk-pulse{animation:mk-pulse 1.4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.mk-trail{animation:mk-trail 1.7s linear infinite;transform-box:fill-box;transform-origin:center}

[data-inview="false"] .mk-anim{animation-play-state:paused!important}
@media (prefers-reduced-motion:reduce){.mk-anim{animation:none!important}}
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
   2) FALLING CANVAS — snow + gifts / santa hats / stars / candy canes / bells
      (ek hi 2D canvas, sprites pehle se ban jaate hain, off-screen pe pause)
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

function FallingCanvas({ paused }) {
  const canvasRef = useRef(null);
  const stateRef = useRef({ flakes: [], toys: [], w: 0, h: 0, dpr: 1, sprite: null, toySprites: [] });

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

    // toy sprites (ek baar banate hain, baar baar draw nahi karte)
    s.toySprites = [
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
      s.dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      s.w = r.width;
      s.h = r.height;
      canvas.width = Math.round(r.width * s.dpr);
      canvas.height = Math.round(r.height * s.dpr);
      canvas.getContext("2d").setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
      const flakes = Math.round(Math.min(70, Math.max(24, r.width / 14)));
      const toys = r.width < 640 ? 6 : r.width < 1024 ? 9 : 12;
      s.flakes = Array.from({ length: flakes }, () => makeFlake(s, true));
      s.toys = Array.from({ length: toys }, () => makeToy(s, true));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(parent);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (paused) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const s = stateRef.current;
    let raf;
    let last = performance.now();

    const tick = (t) => {
      raf = requestAnimationFrame(tick);
      if (t - last < 32) return; // ~30fps cap: halka aur smooth
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      const wind = Math.sin(t / 4000) * 14;
      ctx.clearRect(0, 0, s.w, s.h);

      // snow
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

      // gifts / hats / stars / canes / bells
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
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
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
   3) THREE.JS SCENE — sirf 3D gifts (tree hata diya)
      (dynamic import: three alag chunk me load hota hai, page speed safe)
   ════════════════════════════════════════════════════════════ */
function glowTexture(THREE) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const x = c.getContext("2d");
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.25, "rgba(255,255,255,.55)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function shadowTexture(THREE) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const x = c.getContext("2d");
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(0,0,0,.75)");
  g.addColorStop(0.5, "rgba(0,0,0,.3)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

function wrapTexture(THREE, base, accent) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const x = c.getContext("2d");
  x.fillStyle = base;
  x.fillRect(0, 0, 256, 256);
  const g = x.createLinearGradient(0, 0, 256, 256);
  g.addColorStop(0, "rgba(255,255,255,.16)");
  g.addColorStop(0.5, "rgba(255,255,255,0)");
  g.addColorStop(1, "rgba(0,0,0,.22)");
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  // fine snowflake pattern
  x.strokeStyle = accent;
  x.globalAlpha = 0.5;
  x.lineWidth = 2;
  x.lineCap = "round";
  for (let gy = 0; gy < 4; gy++) {
    for (let gx = 0; gx < 4; gx++) {
      const cx = 32 + gx * 64 + (gy % 2 ? 16 : -16);
      const cy = 32 + gy * 64;
      for (let k = 0; k < 3; k++) {
        const a = (k * Math.PI) / 3;
        x.beginPath();
        x.moveTo(cx - Math.cos(a) * 7, cy - Math.sin(a) * 7);
        x.lineTo(cx + Math.cos(a) * 7, cy + Math.sin(a) * 7);
        x.stroke();
      }
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

async function buildScene({ canvas, root, slots, animated, isDisposed }) {
  const THREE = await import("three");
  const { RoomEnvironment } = await import("three/addons/environments/RoomEnvironment.js");
  const { RoundedBoxGeometry } = await import("three/addons/geometries/RoundedBoxGeometry.js");
  if (isDisposed()) return null;

  const FOV = 30;
  const CAMZ = 14;
  const tanH = Math.tan(THREE.MathUtils.degToRad(FOV / 2));

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
  camera.position.set(0, 0, CAMZ);

  // realistic reflections (koi external HDR file nahi chahiye)
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.8;
  pmrem.dispose();

  const key = new THREE.DirectionalLight(0xffe0b0, 1.6);
  key.position.set(-4, 6, 8);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x6cc8ee, 1.4);
  rim.position.set(6, 3, -4);
  scene.add(rim);

  const glow = glowTexture(THREE);
  const shadowTex = shadowTexture(THREE);

  /* ---------- viewport helpers ---------- */
  let H = 1;
  let halfH = tanH * CAMZ;
  let halfW = halfH;
  let pxToW = 0.01;

  const toWorld = (cx, cy, rr_) => ({
    x: ((cx - rr_.left) / rr_.width - 0.5) * 2 * halfW,
    y: -((cy - rr_.top) / rr_.height - 0.5) * 2 * halfH,
  });

  /* ---------- gift factory ---------- */
  const baseGeo = new RoundedBoxGeometry(1, 0.8, 1, 5, 0.07);
  const lidGeo = new RoundedBoxGeometry(1.08, 0.27, 1.08, 5, 0.06);
  const bandA = new RoundedBoxGeometry(0.2, 0.806, 1.012, 2, 0.012);
  const bandB = new RoundedBoxGeometry(1.012, 0.806, 0.2, 2, 0.012);
  const lidBandA = new RoundedBoxGeometry(0.21, 0.286, 1.092, 2, 0.012);
  const lidBandB = new RoundedBoxGeometry(1.092, 0.286, 0.21, 2, 0.012);

  const loopCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.12, 0.2, 0.02),
      new THREE.Vector3(0.38, 0.36, 0.04),
      new THREE.Vector3(0.62, 0.34, 0.05),
      new THREE.Vector3(0.72, 0.16, 0.04),
      new THREE.Vector3(0.58, 0.0, 0.02),
      new THREE.Vector3(0.3, -0.02, 0),
    ],
    true,
    "catmullrom",
    0.5
  );
  const loopGeo = new THREE.TubeGeometry(loopCurve, 36, 0.055, 8, true);
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.14, -0.2, 0.1),
    new THREE.Vector3(0.3, -0.42, 0.06),
    new THREE.Vector3(0.4, -0.62, 0.02),
  ]);
  const tailGeo = new THREE.TubeGeometry(tailCurve, 16, 0.042, 8, false);
  const knotGeo = new THREE.SphereGeometry(0.1, 16, 12);
  const planeGeo = new THREE.PlaneGeometry(1, 1);

  const ribbonMats = {
    gold: new THREE.MeshStandardMaterial({ color: 0xf2c36b, metalness: 1, roughness: 0.22, envMapIntensity: 1.3 }),
    silver: new THREE.MeshStandardMaterial({ color: 0xe3e9f0, metalness: 1, roughness: 0.2, envMapIntensity: 1.3 }),
    red: new THREE.MeshPhysicalMaterial({ color: 0xc1121f, metalness: 0.2, roughness: 0.3, clearcoat: 1 }),
  };

  const makeGift = (style, slot) => {
    const wrapMat = new THREE.MeshPhysicalMaterial({
      map: wrapTexture(THREE, style.wrap, style.accent),
      roughness: 0.4,
      metalness: 0.05,
      clearcoat: 0.8,
      clearcoatRoughness: 0.25,
    });
    const rb = ribbonMats[style.ribbon];

    const holder = new THREE.Group();
    const model = new THREE.Group();
    holder.add(model);

    const base = new THREE.Mesh(baseGeo, wrapMat);
    base.position.y = -0.1;
    model.add(base);
    const b1 = new THREE.Mesh(bandA, rb);
    b1.position.y = -0.1;
    const b2 = new THREE.Mesh(bandB, rb);
    b2.position.y = -0.1;
    model.add(b1, b2);

    const lid = new THREE.Group();
    lid.position.y = 0.4;
    const lidMesh = new THREE.Mesh(lidGeo, wrapMat);
    const l1 = new THREE.Mesh(lidBandA, rb);
    const l2 = new THREE.Mesh(lidBandB, rb);
    lid.add(lidMesh, l1, l2);

    // bow
    const bow = new THREE.Group();
    bow.position.y = 0.15;
    bow.scale.setScalar(0.85);
    const loopR = new THREE.Mesh(loopGeo, rb);
    loopR.rotation.y = -0.35;
    const loopL = new THREE.Mesh(loopGeo, rb);
    loopL.scale.x = -1;
    loopL.rotation.y = 0.35;
    const knot = new THREE.Mesh(knotGeo, rb);
    const tailR = new THREE.Mesh(tailGeo, rb);
    tailR.rotation.z = -0.2;
    const tailL = new THREE.Mesh(tailGeo, rb);
    tailL.scale.x = -1;
    tailL.rotation.z = 0.2;
    bow.add(loopR, loopL, knot, tailR, tailL);
    lid.add(bow);
    model.add(lid);

    const shadow = new THREE.Mesh(
      planeGeo,
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0 })
    );
    shadow.position.z = -0.6;

    // dabba khulne par andar se roshni nikalti hai
    const light = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glow,
        color: 0xffd27a,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    light.visible = false;

    holder.visible = false;
    shadow.visible = false;
    scene.add(holder, shadow, light);

    return {
      slot,
      holder,
      lid,
      shadow,
      light,
      size: 1,
      home: { x: 0, y: 0 },
      // st: animation state (GSAP isko tween karta hai)
      st: { x: 0, y: 0, s: 1, rx: 0, ry: 0, rz: 0, landed: false },
      hover: 0,
      hoverTarget: 0,
      baseRY: (Math.random() - 0.5) * 0.5,
      phase: Math.random() * 6,
    };
  };

  const gifts = slots.map((slot, i) => makeGift(GIFT_STYLES[i % GIFT_STYLES.length], slot));

  /* ---------- burst particles ---------- */
  const MAXP = 240;
  const pPos = new Float32Array(MAXP * 3);
  const pCol = new Float32Array(MAXP * 3);
  const pVel = new Float32Array(MAXP * 3);
  const pBase = new Float32Array(MAXP * 3);
  const pLife = new Float32Array(MAXP);
  const pMax = new Float32Array(MAXP).fill(1);
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute("color", new THREE.BufferAttribute(pCol, 3));
  const pMat = new THREE.PointsMaterial({
    size: 0.16,
    map: glow,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  const pts = new THREE.Points(pGeo, pMat);
  pts.frustumCulled = false;
  scene.add(pts);
  let pHead = 0;
  let pAlive = 0;

  const burst = (x, y, size, count = 30) => {
    for (let n = 0; n < count; n++) {
      const i = pHead;
      pHead = (pHead + 1) % MAXP;
      const a = Math.random() * Math.PI * 2;
      const sp = (0.5 + Math.random() * 1.6) * size;
      pPos[i * 3] = x + Math.cos(a) * size * 0.3;
      pPos[i * 3 + 1] = y - size * 0.4;
      pPos[i * 3 + 2] = 0.3;
      pVel[i * 3] = Math.cos(a) * sp;
      pVel[i * 3 + 1] = Math.abs(Math.sin(a)) * sp * 1.3 + size * 0.3;
      pVel[i * 3 + 2] = 0;
      pLife[i] = pMax[i] = 0.7 + Math.random() * 0.7;
      const gold = Math.random() < 0.7;
      pBase[i * 3] = 1;
      pBase[i * 3 + 1] = gold ? 0.82 : 1;
      pBase[i * 3 + 2] = gold ? 0.45 : 0.9;
    }
    pAlive = MAXP;
  };

  /* ---------- layout ---------- */
  const layout = () => {
    const rr_ = root.getBoundingClientRect();
    gifts.forEach((g) => {
      const r = g.slot.getBoundingClientRect();
      const c = toWorld(r.left + r.width / 2, r.top + r.height / 2, rr_);
      g.home.x = c.x;
      g.home.y = c.y;
      g.size = Math.min(r.width, r.height) * pxToW;
      if (g.st.landed || !animated) {
        g.st.x = c.x;
        g.st.y = c.y;
        g.st.s = 1;
      }
    });
  };

  const resize = () => {
    const rr_ = root.getBoundingClientRect();
    const W = Math.max(1, rr_.width);
    H = Math.max(1, rr_.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    renderer.setPixelRatio(dpr);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    halfH = tanH * CAMZ;
    halfW = halfH * camera.aspect;
    pxToW = (2 * halfH) / H;
    layout();
    if (!animated) renderOnce();
    else wake();
  };

  /* ---------- per-frame ---------- */
  const update = (dt, t) => {
    gifts.forEach((g) => {
      const { st, holder, lid, shadow, light } = g;
      g.hover += (g.hoverTarget - g.hover) * 0.14;
      const hv = g.hover;
      holder.position.set(st.x, st.y + hv * 0.07 * g.size, 0);
      holder.rotation.set(0.3 + st.rx, g.baseRY + st.ry + hv * 0.55, st.rz);
      holder.scale.setScalar((g.size / 1.08) * st.s * (1 + hv * 0.1));

      // lid khulta hai
      lid.position.y = 0.4 + hv * 0.46;
      lid.rotation.z = hv * 0.24;
      lid.rotation.x = hv * -0.12;

      // andar ki roshni
      if (hv > 0.01) {
        light.visible = true;
        light.position.set(st.x, st.y + g.size * 0.38, 0.4);
        light.scale.set(g.size * 1.9, g.size * 1.9, 1);
        light.material.opacity = hv * 0.8;
      } else if (light.visible) {
        light.visible = false;
      }

      const h = Math.max(0, (st.y - g.home.y) / Math.max(g.size, 0.001));
      const sc = g.size * 1.25 * st.s * (1 / (1 + h * 0.8));
      shadow.position.set(st.x, g.home.y - g.size * 0.46, -0.6);
      shadow.scale.set(sc, sc * 0.28, 1);
      shadow.material.opacity = Math.min(1, st.s) * 0.7 * (1 / (1 + h * 1.2));
    });

    if (pAlive > 0) {
      let alive = 0;
      for (let i = 0; i < MAXP; i++) {
        if (pLife[i] > 0) {
          pPos[i * 3] += pVel[i * 3] * dt;
          pPos[i * 3 + 1] += pVel[i * 3 + 1] * dt;
          pVel[i * 3 + 1] -= 2.4 * dt;
          pLife[i] -= dt;
          const f = Math.max(0, pLife[i] / pMax[i]);
          const ff = f * f;
          pCol[i * 3] = pBase[i * 3] * ff;
          pCol[i * 3 + 1] = pBase[i * 3 + 1] * ff;
          pCol[i * 3 + 2] = pBase[i * 3 + 2] * ff;
          if (pLife[i] > 0) alive++;
        } else {
          pCol[i * 3] = pCol[i * 3 + 1] = pCol[i * 3 + 2] = 0;
        }
      }
      pAlive = alive;
      pGeo.attributes.position.needsUpdate = true;
      pGeo.attributes.color.needsUpdate = true;
    }
  };

  // On-demand rendering: loop sirf tab chalta hai jab kuch animate ho raha ho
  // (gift gir raha ho, dabba khul raha ho, sparkles ho). Baaki time GPU/CPU free.
  let raf = 0;
  let running = true;
  let last = performance.now();
  const needsMore = () =>
    pAlive > 0 ||
    gifts.some(
      (g) =>
        (g.holder.visible && !g.st.landed) || Math.abs(g.hoverTarget - g.hover) > 0.003
    );
  const frame = (now) => {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt, now / 1000);
    renderer.render(scene, camera);
    if (running && needsMore()) raf = requestAnimationFrame(frame);
  };
  const wake = () => {
    if (!animated || !running || raf) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };
  function renderOnce() {
    update(0, 1);
    renderer.render(scene, camera);
  }
  // reduced-motion me hover ke liye chhota sa temporary loop
  const kick = () => {
    const t0 = performance.now();
    const f = (n) => {
      update(0.016, 1);
      renderer.render(scene, camera);
      if (n - t0 < 800) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  };
  const setRunning = (v) => {
    if (!animated) return;
    running = v;
    if (v) wake();
    else if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };

  /* ---------- public API ---------- */
  const api = {
    resize,
    setRunning,
    hover(i, on) {
      const g = gifts[i];
      if (!g) return;
      if (on && !g.st.landed) return;
      if (on && g.hoverTarget === 0) {
        burst(g.home.x, g.home.y + g.size * 0.9, g.size * 0.6, 22);
      }
      g.hoverTarget = on ? 1 : 0;
      if (!animated) kick();
      else wake();
    },
    // reduced-motion: gifts seedha apni jagah par
    placeAll() {
      gifts.forEach((g) => {
        g.holder.visible = true;
        g.shadow.visible = true;
        g.st.landed = true;
        g.st.s = 1;
      });
      layout();
      renderOnce();
    },
    // gift sack se girta hai (cx, cy = viewport coords of sack)
    drop(i, cx, cy, onImpact) {
      const g = gifts[i];
      if (!g) return;
      const rr_ = root.getBoundingClientRect();
      const s0 = toWorld(cx, cy, rr_);
      const { st } = g;
      st.landed = false;
      st.x = s0.x;
      st.y = s0.y;
      st.s = 0.2;
      g.holder.visible = true;
      g.shadow.visible = true;
      wake();

      const dur = gsap.utils.random(1.6, 2);
      const tl = gsap.timeline();
      tl.to(st, { x: () => g.home.x, duration: dur * 0.92, ease: "power2.out" }, 0)
        .to(st, { y: () => g.home.y, duration: dur, ease: "bounce.out" }, 0)
        .to(st, { s: 1, duration: 0.8, ease: "back.out(1.6)" }, 0)
        .fromTo(st, { ry: 0 }, { ry: Math.PI * 2 * gsap.utils.random(1.5, 2.5, 1), duration: dur, ease: "power2.out" }, 0)
        .fromTo(st, { rz: gsap.utils.random(-1, -0.4) }, { rz: 0, duration: dur, ease: "power2.out" }, 0)
        .fromTo(st, { rx: -0.9 }, { rx: 0, duration: dur, ease: "power2.out" }, 0)
        .call(
          () => {
            burst(g.home.x, g.home.y, g.size);
            onImpact && onImpact();
          },
          null,
          dur * 0.364
        )
        .call(() => {
          st.landed = true;
        }, null, dur);
    },
    dispose() {
      cancelAnimationFrame(raf);
      raf = 0;
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach((m) => {
            if (m.map) m.map.dispose();
            m.dispose();
          });
        }
      });
      glow.dispose();
      shadowTex.dispose();
      envRT.dispose();
      renderer.dispose();
    },
  };

  resize();
  if (!animated) api.placeAll();
  else wake();
  return api;
}

/* ════════════════════════════════════════════════════════════
   4) SANTA — gilded silhouette sleigh (right se left, sirf EK baar)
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
   5) MAIN HERO
   ════════════════════════════════════════════════════════════ */
export default function ChristmasHero() {
  const reduce = useReducedMotion();
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const santaRef = useRef(null);
  const sackRef = useRef(null);
  const listRef = useRef(null);
  const apiRef = useRef(null);

  const [inView, setInView] = useState(true);
  const [santaGone, setSantaGone] = useState(false); // Santa ek baar jaake DOM se hat jaata hai
  const [ready, setReady] = useState(false); // saare gifts land hone ke baad hi interaction
  const [noGL, setNoGL] = useState(false); // WebGL na chale to icon fallback
  const [active, setActive] = useState(-1); // kaunsa gift khula hai

  /* — 3D scene + Santa choreography — */
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let disposed = false;
    let api = null;
    let tl;
    let ctx;
    let idleId;
    let safety;

    const slots = gsap.utils.toArray("[data-slot]", root);

    const io = new IntersectionObserver(
      ([entry]) => {
        const vis = entry.isIntersecting;
        root.dataset.inview = String(vis);
        setInView(vis);
        api && api.setRunning(vis);
        tl && tl.paused(!vis);
      },
      { threshold: 0.05 }
    );
    io.observe(root);

    const ro = new ResizeObserver(() => api && api.resize());
    ro.observe(root);

    const start = async () => {
      try {
        api = await buildScene({
          canvas: canvasRef.current,
          root,
          slots,
          animated: !reduce,
          isDisposed: () => disposed,
        });
      } catch (err) {
        api = null;
      }
      if (disposed) {
        api && api.dispose();
        return;
      }
      if (!api) {
        setNoGL(true);
        setReady(true);
        return;
      }
      apiRef.current = api;

      if (reduce) {
        setReady(true);
        return;
      }
      api.setRunning(root.dataset.inview !== "false");

      ctx = gsap.context(() => {
        const santa = santaRef.current;
        const sack = sackRef.current;
        if (!santa || !sack) {
          setReady(true);
          return;
        }

        const heroW = root.clientWidth;
        const heroH = root.clientHeight;
        const rootRect = root.getBoundingClientRect();
        const sw = santa.offsetWidth;
        const startX = heroW + 60;
        const endX = -sw - 60;
        const travel = startX - endX;
        const D = heroW < 640 ? 5.5 : heroW < 1024 ? 6.5 : 7.5; // Santa fast
        const dip = Math.min(heroH * 0.14, 150);
        const sackX = sw * (SACK_CX / SANTA_VB_W);

        gsap.set(santa, { x: startX, y: 0, rotation: 0, autoAlpha: 1, force3D: true });
        gsap.set(sack, { transformBox: "fill-box", transformOrigin: "50% 100%" });

        let landed = 0;
        const onLanded = () => {
          landed += 1;
          if (landed >= slots.length) setReady(true);
        };

        const dropOne = (i) => {
          const sr = sack.getBoundingClientRect();
          const cx = sr.left + sr.width / 2;
          const cy = sr.top + sr.height * 0.7;
          gsap.fromTo(
            sack,
            { scaleX: 1.08, scaleY: 0.86 },
            { scaleX: 1, scaleY: 1, duration: 0.7, ease: "elastic.out(1,0.35)" }
          );
          api.drop(i, cx, cy, onLanded);
        };

        // Santa sirf ek baar: aata hai, gifts girata hai, chala jaata hai
        tl = gsap.timeline({
          delay: 0.5,
          onComplete: () => setSantaGone(true),
        });
        tl.to(santa, { x: endX, duration: D, ease: "none" }, 0)
          .to(santa, { y: dip, duration: D / 2, ease: "sine.inOut", yoyo: true, repeat: 1 }, 0)
          .fromTo(santa, { rotation: -4 }, { rotation: 3, duration: D, ease: "sine.inOut" }, 0);

        slots.forEach((el, i) => {
          const r = el.getBoundingClientRect();
          const cx = r.left + r.width / 2;
          const xAtDrop = cx - rootRect.left - sackX;
          const rowBias = ((r.top - rootRect.top) / heroH) * 0.35;
          const t = gsap.utils.clamp(0.3, D - 0.5, ((startX - xAtDrop) / travel) * D + rowBias);
          tl.call(() => ctx.add(() => dropOne(i)), null, t);
        });

        if (root.dataset.inview === "false") tl.paused(true);
        safety = setTimeout(() => setReady(true), (D + 6) * 1000);
      }, root);
    };

    // page ka main thread free hone ke baad hi 3D load karo (PageSpeed / TBT safe)
    if ("requestIdleCallback" in window) {
      idleId = window.requestIdleCallback(start, { timeout: 1500 });
    } else {
      idleId = setTimeout(start, 400);
    }

    return () => {
      disposed = true;
      if ("cancelIdleCallback" in window && typeof idleId === "number") {
        window.cancelIdleCallback(idleId);
      }
      clearTimeout(idleId);
      clearTimeout(safety);
      io.disconnect();
      ro.disconnect();
      tl && tl.kill();
      ctx && ctx.revert();
      if (api) api.dispose();
      apiRef.current = null;
    };
  }, [reduce]);

  /* khula gift 3D scene me bhi khule */
  useEffect(() => {
    const api = apiRef.current;
    if (!api) return;
    for (let i = 0; i < SERVICES.length; i++) api.hover(i, i === active);
  }, [active]);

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

  const onGiftClick = (e, i) => {
    if (!ready) return;
    // mouse: hover se already khula hai, click pe band mat karo. touch/keyboard: toggle
    if (e.nativeEvent.pointerType === "mouse") setActive(i);
    else setActive((a) => (a === i ? -1 : i));
  };

  /* text entrance */
  const wordsParent = {
    hidden: {},
    show: { transition: { staggerChildren: 0.07, delayChildren: 0.25 } },
  };
  const word = {
    hidden: { y: "110%", opacity: 0 },
    show: { y: 0, opacity: 1, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
  };
  const fadeUp = (delay) => ({
    initial: reduce ? false : { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] },
  });

  return (
    <section
      ref={rootRef}
      data-inview="true"
      aria-labelledby="mk-xmas-title"
      className="relative isolate min-h-[100svh] w-full overflow-hidden text-white"
      style={{ background: "var(--bg-main)" }}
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

      {/* Overlay bahut halka: sirf left text ke peeche, aur neeche thoda.
          Aur kam/zyada karna ho to 0.5 / 0.4 wali values badlo, ya dono div hata do. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-[linear-gradient(90deg,rgba(0,23,31,0.5)_0%,rgba(0,23,31,0.14)_55%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-20 h-1/3 bg-[linear-gradient(0deg,rgba(0,23,31,0.4),transparent)]"
      />

      <Lights />
      {!reduce && <FallingCanvas paused={!inView} />}

      {/* ── WEBGL: 3D gifts ────────────────────────── */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[19] h-full w-full"
      />

      {/* ── SANTA (ek baar, phir DOM se hat jaata hai) ── */}
      {!reduce && !santaGone && (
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
      <div className="relative z-20 mx-auto w-full max-w-7xl px-5 pb-20 pt-28 sm:px-8 sm:pb-28 lg:pt-36">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          {/* copy */}
          <div className="lg:col-span-7">
            <motion.div
              {...fadeUp(0.1)}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[rgba(5,25,35,0.6)] px-4 py-1.5 text-sm"
            >
              <Gift size={15} style={{ color: GOLD }} />
              Christmas Eve Special
            </motion.div>

            <motion.h1
              id="mk-xmas-title"
              variants={wordsParent}
              initial={reduce ? false : "hidden"}
              animate="show"
              className="mt-5 text-white [text-shadow:0_4px_30px_rgba(0,0,0,.55)]"
            >
              {TITLE_WORDS.map(({ w, hl }, i) => (
                <span
                  key={i}
                  className="-mb-[0.14em] mr-[0.22em] inline-block overflow-hidden pb-[0.14em] align-bottom"
                >
                  <motion.span
                    variants={word}
                    className={
                      hl
                        ? "inline-block bg-[linear-gradient(100deg,#fff1a8,#f6c453_60%,#e8a33d)] bg-clip-text text-transparent"
                        : "inline-block"
                    }
                  >
                    {w}
                  </motion.span>
                </span>
              ))}
            </motion.h1>

            <motion.p
              {...fadeUp(0.9)}
              className="mt-4 max-w-md text-base text-[#e2eaf4] [text-shadow:0_2px_14px_rgba(0,0,0,.5)] sm:text-lg"
            >
              Rank higher, sell more and start the new year strong.
            </motion.p>

            <motion.div {...fadeUp(1.05)} className="mt-7 flex flex-wrap items-center gap-4">
              <Button href="/contact">Claim 30% Off</Button>
              <Button href="/services" variant="outline">
                Explore Services
              </Button>
            </motion.div>
          </div>

          {/* offer seal (tree ki jagah) */}
          <div className="flex justify-center lg:col-span-5 lg:justify-end lg:pr-8">
            <motion.div
              initial={reduce ? false : { opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 90, damping: 14, delay: 1.2 }}
              className="relative size-[132px] sm:size-[170px] lg:size-[230px]"
            >
              <div className="absolute inset-0">
                <div
                  aria-hidden="true"
                  className="absolute -inset-6 rounded-full"
                  style={{
                    background:
                      "radial-gradient(closest-side, rgba(246,196,83,.28), rgba(246,196,83,.08) 65%, transparent)",
                  }}
                />
                <svg
                  viewBox="0 0 200 200"
                  className="absolute inset-0 h-full w-full"
                  aria-hidden="true"
                >
                  <defs>
                    <path id="mk-seal-ring" d="M100 100 m-83 0 a83 83 0 1 1 166 0 a83 83 0 1 1 -166 0" />
                  </defs>
                  <text fill={GOLD} fontSize="12" fontWeight="700" letterSpacing="3.6">
                    <textPath href="#mk-seal-ring">
                      CHRISTMAS EVE SPECIAL • ON ALL SERVICES •{" "}
                    </textPath>
                  </text>
                </svg>
                <div
                  className="absolute inset-[16%] grid place-items-center overflow-hidden rounded-full border border-[rgba(246,196,83,.75)] shadow-[0_0_40px_rgba(246,196,83,.3)]"
                  style={{
                    background:
                      "radial-gradient(circle at 30% 25%, rgba(246,196,83,.3), rgba(0,23,31,.9) 70%)",
                  }}
                >
                  <div className="relative flex flex-col items-center leading-none">
                    <div className="flex items-start font-black text-white">
                      <span className="text-4xl tabular-nums sm:text-5xl lg:text-6xl">
                        30
                      </span>
                      <span className="mt-1 text-base sm:text-xl lg:text-2xl">%</span>
                    </div>
                    <span
                      className="mt-1.5 text-xs font-bold tracking-[0.3em] sm:text-sm lg:text-base"
                      style={{ color: GOLD }}
                    >
                      OFF
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* services — 3D gifts yahan land hote hain.
            Hover (desktop) / tap (mobile) -> dabba khulta hai -> service upar pop out hoti hai -> uspe click = page */}
        <ul
          ref={listRef}
          className="mt-12 grid grid-cols-3 gap-x-3 gap-y-14 sm:grid-cols-6 sm:gap-y-6 lg:mt-16"
        >
          {SERVICES.map(({ title, Icon, href }, i) => {
            const open = ready && active === i;
            return (
              <li
                key={title}
                className={`relative list-none ${open ? "z-40" : "z-0"}`}
                onPointerEnter={(e) => {
                  if (ready && e.pointerType === "mouse") setActive(i);
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType === "mouse") setActive((a) => (a === i ? -1 : a));
                }}
              >
                {/* gift (3D canvas isi box ke upar draw hota hai) */}
                <button
                  type="button"
                  data-slot
                  aria-expanded={open}
                  aria-label={`${title} — open gift`}
                  onClick={(e) => onGiftClick(e, i)}
                  className="relative mx-auto grid aspect-square w-[84px] cursor-pointer place-items-center rounded-2xl bg-transparent outline-none [-webkit-tap-highlight-color:transparent] [touch-action:manipulation] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f6c453] sm:w-[104px] lg:w-[120px]"
                >
                  {noGL && <Gift size={44} style={{ color: GOLD }} aria-hidden="true" />}
                </button>

                {/* pop-out service */}
                <div
                  className={`pointer-events-none absolute inset-x-0 bottom-[64%] z-40 flex ${POP_ALIGN[i % 3]}`}
                >
                  <Link
                    to={href}
                    tabIndex={open ? 0 : -1}
                    aria-hidden={!open}
                    aria-label={`${title} — 30% off`}
                    onClick={() => setActive(-1)}
                    className={`flex w-max max-w-[150px] origin-bottom items-center justify-center gap-1.5 rounded-xl border border-[rgba(246,196,83,.75)] bg-[rgba(5,25,35,.9)] px-3 py-2 text-center text-[11px] font-semibold leading-tight text-white shadow-[0_10px_30px_rgba(0,0,0,.45)] transition-[transform,opacity] duration-500 ease-[cubic-bezier(.34,1.56,.64,1)] hover:bg-[rgba(10,40,56,.95)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f6c453] sm:max-w-[170px] sm:text-xs ${
                      open
                        ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
                        : "translate-y-[70%] scale-[.25] opacity-0"
                    }`}
                  >
                    <Icon size={14} className="shrink-0" style={{ color: GOLD }} />
                    <span>{title}</span>
                    <ArrowUpRight size={13} className="shrink-0 opacity-70" />
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>

        <motion.p
          initial={false}
          animate={{ opacity: ready ? 0.75 : 0 }}
          transition={{ duration: 0.6 }}
          className="mt-8 text-center text-xs text-white [text-shadow:0_2px_10px_rgba(0,0,0,.6)] sm:text-sm"
        >
          <span className="hidden sm:inline">Hover on a gift to unwrap a service</span>
          <span className="sm:hidden">Tap a gift to unwrap a service</span>
        </motion.p>
      </div>
    </section>
  );
}