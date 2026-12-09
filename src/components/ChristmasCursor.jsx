// ChristmasCursor.jsx
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

/* ════════════════════════════════════════════════════════════
   CONFIG
   ════════════════════════════════════════════════════════════ */
const HOME_PATHS = ["/"]; // sirf in pages pe cursor chalega
const SHOW_UNTIL = new Date("2027-01-02T23:59:59+05:30").getTime(); // iske baad apne aap band

const GOLD = "#f6c453";
const RED = "#d62839";
const MAX_PARTS = 40;

const INTERACTIVE = "a,button,[role='button'],summary,select,label[for],[data-cursor='hover']";
const TEXTFIELD = "input:not([type='checkbox']):not([type='radio']):not([type='button']):not([type='submit']),textarea,[contenteditable='true']";

function detectLite() {
  const n = navigator;
  const c = n.connection;
  if (c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || ""))) return true;
  if (n.deviceMemory && n.deviceMemory <= 2) return true;
  if (n.hardwareConcurrency && n.hardwareConcurrency <= 2) return true;
  return false;
}

const CSS = `
html.mk-xc, html.mk-xc *{cursor:none!important}
html.mk-xc input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]),
html.mk-xc textarea,
html.mk-xc [contenteditable="true"]{cursor:text!important}

.mk-xc-wrap{position:fixed;inset:0;z-index:2147483000;pointer-events:none;opacity:0;transition:opacity .2s ease}
.mk-xc-wrap[data-show="1"]:not([data-state="text"]){opacity:1}

.mk-xc-canvas{position:absolute;inset:0;width:100%;height:100%}
.mk-xc-pt{position:absolute;left:0;top:0;width:0;height:0;will-change:transform}

.mk-xc-scale{position:absolute;display:grid;place-items:center;transition:transform .32s cubic-bezier(.34,1.56,.64,1)}
.mk-xc-ring{left:-19px;top:-19px;width:38px;height:38px}
.mk-xc-core{left:-10px;top:-10px;width:20px;height:20px}

.mk-xc-spin{width:100%;height:100%;border-radius:50%;box-sizing:border-box;
  border:1.5px dashed rgba(246,196,83,.9);
  transition:background-color .25s ease,border-color .25s ease;
  animation:mk-xc-rot 9s linear infinite}
.mk-xc-glow{position:absolute;left:-18px;top:-18px;width:36px;height:36px;border-radius:50%;
  background:radial-gradient(closest-side,rgba(246,196,83,.38),transparent)}

@keyframes mk-xc-rot{to{transform:rotate(360deg)}}

.mk-xc-wrap[data-state="link"] .mk-xc-ring{transform:scale(1.7)}
.mk-xc-wrap[data-state="link"] .mk-xc-spin{background-color:rgba(246,196,83,.14);border-color:#fff1a8}
.mk-xc-wrap[data-state="link"] .mk-xc-core{transform:scale(.55)}

.mk-xc-wrap[data-down="1"] .mk-xc-ring{transform:scale(.75)}
.mk-xc-wrap[data-down="1"][data-state="link"] .mk-xc-ring{transform:scale(1.35)}
.mk-xc-wrap[data-down="1"] .mk-xc-core{transform:scale(1.25)}
`;

/* ════════════════════════════════════════════════════════════
   CURSOR (sirf jab mount ho, tabhi saari cheezein chalti hain)
   ════════════════════════════════════════════════════════════ */
function CursorInner() {
  const wrapRef = useRef(null);
  const ringRef = useRef(null);
  const coreRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const ring = ringRef.current;
    const core = coreRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !ring || !core || !canvas) return;

    const ctx = canvas.getContext("2d");
    const root = document.documentElement;
    const lite = detectLite();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    root.classList.add("mk-xc");

    let W = 0;
    let H = 0;
    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    let mx = -100;
    let my = -100;
    let rx = -100;
    let ry = -100;
    let lx = -100;
    let ly = -100;
    let visible = false;
    let raf = 0;
    let last = 0;
    let dirty = false;
    const parts = [];

    /* ---------- particles ---------- */
    const spawn = (x, y, burst) => {
      const kind = burst ? (Math.random() < 0.55 ? 1 : Math.random() < 0.5 ? 0 : 2) : Math.random() < 0.5 ? 0 : Math.random() < 0.6 ? 1 : 2;
      let vx;
      let vy;
      if (burst) {
        const a = Math.random() * Math.PI * 2;
        const sp = 70 + Math.random() * 150;
        vx = Math.cos(a) * sp;
        vy = Math.sin(a) * sp - 40;
      } else {
        vx = (Math.random() - 0.5) * 36;
        vy = 10 + Math.random() * 34;
      }
      const life = burst ? 0.7 + Math.random() * 0.6 : 0.8 + Math.random() * 0.6;
      if (parts.length >= MAX_PARTS) parts.shift();
      parts.push({
        x,
        y,
        vx,
        vy,
        g: burst ? 140 : 55,
        s: kind === 1 ? 3 + Math.random() * 3 : 1.6 + Math.random() * 2.2,
        life,
        max: life,
        kind,
      });
    };

    const drawPart = (p) => {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      if (p.kind === 1) {
        // 4-point gold sparkle
        const s = p.s;
        const q = s * 0.28;
        ctx.fillStyle = GOLD;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - s);
        ctx.lineTo(p.x + q, p.y - q);
        ctx.lineTo(p.x + s, p.y);
        ctx.lineTo(p.x + q, p.y + q);
        ctx.lineTo(p.x, p.y + s);
        ctx.lineTo(p.x - q, p.y + q);
        ctx.lineTo(p.x - s, p.y);
        ctx.lineTo(p.x - q, p.y - q);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = p.kind === 2 ? RED : "#ffffff";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.s, 0, 6.2832);
        ctx.fill();
      }
    };

    /* ---------- loop (sirf zarurat pe chalta hai) ---------- */
    const loop = (t) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;

      const k = 1 - Math.exp(-dt * 15);
      rx += (mx - rx) * k;
      ry += (my - ry) * k;
      ring.style.transform = `translate3d(${rx.toFixed(1)}px,${ry.toFixed(1)}px,0)`;

      if (parts.length || dirty) {
        ctx.clearRect(0, 0, W, H);
        let n = 0;
        for (let i = 0; i < parts.length; i++) {
          const p = parts[i];
          p.life -= dt;
          if (p.life <= 0) continue;
          p.vy += p.g * dt;
          p.vx *= 1 - 1.2 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          drawPart(p);
          parts[n++] = p;
        }
        parts.length = n;
        ctx.globalAlpha = 1;
        dirty = n > 0;
      }

      if (parts.length || Math.abs(mx - rx) > 0.15 || Math.abs(my - ry) > 0.15) {
        raf = requestAnimationFrame(loop);
      } else {
        raf = 0;
      }
    };
    const wake = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };

    /* ---------- events ---------- */
    const onMove = (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      mx = e.clientX;
      my = e.clientY;
      if (!visible) {
        visible = true;
        rx = lx = mx;
        ry = ly = my;
        wrap.dataset.show = "1";
      }
      core.style.transform = `translate3d(${mx}px,${my}px,0)`;
      if (!lite && Math.hypot(mx - lx, my - ly) > 16) {
        spawn(mx, my, false);
        lx = mx;
        ly = my;
        dirty = true;
      }
      wake();
    };

    const onOver = (e) => {
      const t = e.target;
      if (!(t instanceof Element)) return;
      const state = t.closest(TEXTFIELD) ? "text" : t.closest(INTERACTIVE) ? "link" : "idle";
      if (wrap.dataset.state !== state) wrap.dataset.state = state;
    };

    const onDown = (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      wrap.dataset.down = "1";
      const n = lite ? 6 : 14;
      for (let i = 0; i < n; i++) spawn(e.clientX, e.clientY, true);
      dirty = true;
      wake();
    };
    const onUp = () => {
      wrap.dataset.down = "0";
    };
    const onLeave = () => {
      visible = false;
      wrap.dataset.show = "0";
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("resize", resize, { passive: true });
    root.addEventListener("mouseleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove("mk-xc");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("resize", resize);
      root.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <div ref={wrapRef} className="mk-xc-wrap" data-state="idle" data-show="0" data-down="0" aria-hidden="true">
      <style>{CSS}</style>
      <canvas ref={canvasRef} className="mk-xc-canvas" />

      {/* ring (late follow karti hai) */}
      <div ref={ringRef} className="mk-xc-pt">
        <div className="mk-xc-scale mk-xc-ring">
          <div className="mk-xc-spin" />
        </div>
      </div>

      {/* core snowflake (cursor ke point pe) */}
      <div ref={coreRef} className="mk-xc-pt">
        <div className="mk-xc-glow" />
        <div className="mk-xc-scale mk-xc-core">
          <svg viewBox="-10 -10 20 20" width="20" height="20">
            <g stroke={GOLD} strokeWidth="1.6" strokeLinecap="round" fill="none">
              <path d="M0 -9V9M-7.8 -4.5L7.8 4.5M-7.8 4.5L7.8 -4.5" />
              <path d="M-2.2 -7L0 -5L2.2 -7M-2.2 7L0 5L2.2 7M-8.1 -1.6L-5.6 -2.4L-5.4 -4.6M8.1 1.6L5.6 2.4L5.4 4.6M-8.1 1.6L-5.6 2.4L-5.4 4.6M8.1 -1.6L5.6 -2.4L5.4 -4.6" strokeWidth="1.1" />
            </g>
            <circle r="1.6" fill="#fff6c8" />
          </svg>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   WRAPPER — route + device check
   ════════════════════════════════════════════════════════════ */
export default function ChristmasCursor() {
  const { pathname } = useLocation();
  const [on, setOn] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const calm = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const inDate = Date.now() < SHOW_UNTIL;
    setOn(fine && calm && inDate && HOME_PATHS.includes(pathname));
  }, [pathname]);

  return on ? <CursorInner /> : null;
}