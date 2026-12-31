import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from "framer-motion";
import { ArrowUpRight, MapPin, Megaphone, MonitorSmartphone, Search, Share2, ShoppingCart, Sparkles } from "lucide-react";
import Button from "../components/Button"; // apne project ke hisaab se path adjust karo

/* Text me link: "[word](/path)" likho, wo word link ban jaayega */
const COPY = {
  greeting: "Happy New Year 2027 from MakeOlix",
  title: "New year, brighter growth for your business",
  intro: "Start 2027 with [SEO](/services/seo), ads, and a [website](/services/website-design-development) that work together to bring you customers.",
};

const HOME_SLIDE = { title: "Make it your year", spark: "2027", hue: "#ffd27a", desc: "Six services, one team, one growth plan.", Icon: Sparkles };

const SERVICES = [
  { title: "SEO", spark: "SEO", hue: "#7fe3ff", Icon: Search, href: "/services/seo", desc: "Climb Google with technical, on-page and content SEO." },
  { title: "Performance Marketing", spark: "ADS", hue: "#ffd27a", Icon: Megaphone, href: "/services/performance-marketing", desc: "ROI-focused campaigns that turn clicks into customers." },
  { title: "Website Design & Development", spark: "WEB", hue: "#b9a7ff", Icon: MonitorSmartphone, href: "/services/website-design-development", desc: "Fast, modern websites built to convert." },
  { title: "Local SEO Services", spark: "LOCAL", hue: "#8dffc4", Icon: MapPin, href: "/services/local-seo", desc: "Show up in Google Maps and “near me” searches." },
  { title: "Ecommerce Development", spark: "SHOP", hue: "#ff8fab", Icon: ShoppingCart, href: "/services/ecommerce-development", desc: "Online stores that make buying easy." },
  { title: "Social Media Marketing", spark: "SOCIAL", hue: "#ffab7a", Icon: Share2, href: "/services/social-media-marketing", desc: "Grow your brand and keep your audience engaged." },
];

const SLIDES = [HOME_SLIDE, ...SERVICES];
const SLIDE_MS = 4500;

const CSS = `
@keyframes ny-rise{from{transform:translateY(24px)}to{transform:none}}
@keyframes ny-fill{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes ny-swing{0%,100%{transform:rotate(5deg)}50%{transform:rotate(-5deg)}}
@keyframes ny-sweep{from{transform:translateX(-160%) skewX(-18deg)}to{transform:translateX(420%) skewX(-18deg)}}
.ny-rise{animation:ny-rise .8s cubic-bezier(.22,1,.36,1) both}
.ny-fill{transform-origin:left;animation:ny-fill ${SLIDE_MS}ms linear both}
.ny-swing{transform-origin:top center;animation:ny-swing 3.6s ease-in-out infinite}
.ny-sweep{animation:ny-sweep .9s ease-out both}
@media (prefers-reduced-motion:reduce){.ny-rise,.ny-fill,.ny-swing,.ny-sweep{animation:none}.ny-sweep{display:none}}
`;

function Rich({ text }) {
  return text.split(/(\[[^\]]+\]\([^)]+\))/g).map((part, i) => {
    const m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    return m ? (
      <Link key={i} to={m[2]} className="underline decoration-[#ffd27a] underline-offset-4 hover:text-[#ffd27a]">{m[1]}</Link>
    ) : part;
  });
}

/* canvas ka common setup: resize + screen se bahar / tab hidden hone par pause */
function runCanvas(canvas, { onResize, frame, still }) {
  const ctx = canvas.getContext("2d");
  const size = { w: 0, h: 0 };
  let raf = 0, visible = true;

  const loop = (t) => {
    raf = requestAnimationFrame(loop);
    frame(ctx, size, t);
  };
  const run = () => {
    cancelAnimationFrame(raf);
    if (!still && visible && !document.hidden) raf = requestAnimationFrame(loop);
  };
  const ro = new ResizeObserver(() => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    size.w = canvas.offsetWidth;
    size.h = canvas.offsetHeight;
    canvas.width = size.w * dpr;
    canvas.height = size.h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    onResize?.(ctx, size);
  });
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); });
  ro.observe(canvas);
  io.observe(canvas);
  document.addEventListener("visibilitychange", run);

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    document.removeEventListener("visibilitychange", run);
  };
}

const fade = (ctx, { w, h }, amount) => {
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = `rgba(0,0,0,${amount})`;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = "lighter";
};

/* poore section ke pataake: rockets, blast aur confetti */
function Fireworks({ apiRef, reduce }) {
  const ref = useRef(null);

  useEffect(() => {
    if (reduce) return;
    let rockets = [], bits = [], next = 600, width = 0, height = 0;
    const hues = SERVICES.map((s) => s.hue);
    const pickHue = () => hues[(Math.random() * hues.length) | 0];

    const burst = (x, y, color, count = 60) => {
      for (let i = 0; i < count && bits.length < 420; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = 1 + Math.random() * 5;
        bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, color: i % 5 ? color : "#ffffff" });
      }
    };

    apiRef.current = {
      burst(clientX, clientY) {
        const r = ref.current.getBoundingClientRect();
        burst(clientX - r.left, clientY - r.top, pickHue(), 80);
      },
      celebrate() {
        [0.55, 0.72, 0.9].forEach((x, i) => burst(width * (width < 1024 ? x - 0.22 : x), height * (0.2 + (i % 2) * 0.12), hues[i], 90));
      },
    };

    const stop = runCanvas(ref.current, {
      frame(ctx, size, t) {
        width = size.w;
        height = size.h;
        fade(ctx, size, 0.22);
        if (t > next) {
          next = t + 900 + Math.random() * 1200;
          rockets.push({ x: size.w * (0.05 + Math.random() * 0.9), y: size.h, top: size.h * (0.1 + Math.random() * 0.3), color: pickHue() });
        }
        rockets = rockets.filter((r) => {
          r.y -= Math.max(4, (r.y - r.top) * 0.05);
          ctx.fillStyle = r.color;
          ctx.fillRect(r.x, r.y, 2.5, 8);
          if (r.y > r.top + 6) return true;
          burst(r.x, r.y, r.color);
          return false;
        });
        bits = bits.filter((b) => b.life > 0);
        for (const b of bits) {
          b.x += b.vx;
          b.y += b.vy;
          b.vx *= 0.97;
          b.vy = b.vy * 0.97 + 0.06;
          b.life -= 0.015;
          ctx.globalAlpha = Math.max(b.life, 0);
          ctx.fillStyle = b.color;
          ctx.fillRect(b.x, b.y, 2.5, 2.5);
        }
        ctx.globalAlpha = 1;
      },
    });

    return () => {
      stop();
      apiRef.current = null;
    };
  }, [apiRef, reduce]);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}

/* laptop screen ke andar dots se banne wala word */
function SparkWord({ word, hue, reduce }) {
  const ref = useRef(null);
  const api = useRef(null);
  const latest = useRef({ word, hue });
  latest.current = { word, hue };

  useEffect(() => {
    const canvas = ref.current;
    let sparks = [];

    const shape = (ctx, { w, h }) => {
      if (!w || !h) return;
      const off = document.createElement("canvas");
      off.width = w;
      off.height = h;
      const x = off.getContext("2d", { willReadFrequently: true });
      const font = (s) => `900 ${s}px Merriweather, serif`;
      x.font = font(100);
      const fontSize = Math.min((w * 0.86 * 100) / x.measureText(latest.current.word).width, h * 0.8);
      x.font = font(fontSize);
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.fillText(latest.current.word, w / 2, h / 2);
      const data = x.getImageData(0, 0, w, h).data;
      const gap = w < 380 ? 3 : 5;
      const pts = [];
      for (let py = 0; py < h; py += gap)
        for (let px = 0; px < w; px += gap)
          if (data[(py * w + px) * 4 + 3] > 128) pts.push([px, py]);
      const step = Math.max(1, Math.ceil(pts.length / 900));
      sparks = pts.filter((_, i) => i % step === 0).map(([tx, ty], i) => {
        const p = sparks[i] || { x: w / 2, y: h / 2, vx: 0, vy: 0 };
        p.tx = tx;
        p.ty = ty;
        p.vx += (Math.random() - 0.5) * 16; // dhamaka, phir naya shape
        p.vy += (Math.random() - 0.5) * 16;
        return p;
      });
      if (reduce) {
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = latest.current.hue;
        sparks.forEach((p) => ctx.fillRect(p.tx, p.ty, 2.2, 2.2));
      }
    };

    const stop = runCanvas(canvas, {
      still: reduce,
      onResize(ctx, size) {
        api.current = () => shape(ctx, size);
        shape(ctx, size);
      },
      frame(ctx, size) {
        fade(ctx, size, 0.35);
        ctx.fillStyle = latest.current.hue;
        for (const p of sparks) {
          p.vx = (p.vx + (p.tx - p.x) * 0.02) * 0.86;
          p.vy = (p.vy + (p.ty - p.y) * 0.02) * 0.86;
          p.x += p.vx;
          p.y += p.vy;
          const s = Math.random() < 0.02 ? 3.5 : 2; // twinkle
          ctx.fillRect(p.x, p.y, s, s);
        }
      },
    });
    document.fonts?.ready.then(() => api.current?.());

    return () => {
      stop();
      api.current = null;
    };
  }, [reduce]);

  useEffect(() => { api.current?.(); }, [word]);

  return <canvas ref={ref} aria-hidden="true" className="h-full w-full" />;
}

function Laptop({ index, open, ready, reduce }) {
  const slide = SLIDES[index];
  const shake = useAnimationControls();

  useEffect(() => {
    if (!ready || reduce) return;
    shake.start({
      rotateY: [0, -16, 11, -6, 2, 0],
      rotateZ: [0, -2, 1.5, -0.5, 0, 0],
      y: [0, -20, 4, -5, 0, 0],
      transition: { duration: 0.85, ease: "easeOut" },
    });
  }, [index, ready, reduce, shake]);

  const spring = reduce ? { duration: 0 } : { type: "spring", stiffness: 70, damping: 13 };

  return (
    <div className="relative mx-auto w-[82%] max-w-[560px] pb-[14%] pt-2 [perspective:1800px] [perspective-origin:50%_70%]">
      {/* laptop ke peeche service ke rang ki roshni */}
      <div
        aria-hidden="true"
        className="absolute -inset-[12%] transition-opacity duration-1000"
        style={{ background: `radial-gradient(closest-side, ${slide.hue}40, transparent)`, opacity: open ? 1 : 0.3 }}
      />
      <motion.div animate={shake} className="relative [transform-style:preserve-3d]">
        <motion.div
          className="relative aspect-[16/10] w-full origin-bottom [transform-style:preserve-3d]"
          initial={reduce ? false : { rotateX: -52, y: "-48%" }}
          animate={open ? { rotateX: -5, y: "0%" } : { rotateX: -52, y: "-48%" }}
          transition={spring}
        >
          {/* lid */}
          <motion.div
            className="absolute inset-0 origin-bottom [transform-style:preserve-3d]"
            initial={{ rotateX: reduce ? 0 : -90, y: -4 }}
            animate={{ rotateX: open ? 0 : -90, y: -4 }}
            transition={spring}
          >
            {/* screen */}
            <div className="absolute inset-0 overflow-hidden rounded-t-[4%] border-[3px] border-[#9aa6b2] bg-[#05080c] p-[2%] [backface-visibility:hidden] [container-type:inline-size]">
              <div
                className="relative flex h-full flex-col overflow-hidden rounded-md text-center transition-opacity duration-500"
                style={{ background: `radial-gradient(ellipse at 50% 25%, ${slide.hue}30, var(--bg-main) 70%)`, opacity: open ? 1 : 0 }}
              >
                <div className="h-[48%] w-full pt-[2%]">
                  <SparkWord word={open ? slide.spark : ""} hue={slide.hue} reduce={reduce} />
                </div>
                <div className="flex flex-1 flex-col items-center justify-center px-[5%] pb-[3%]" aria-live="polite">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={index}
                      className="flex w-full flex-col items-center gap-[1.2cqw]"
                      initial="hide"
                      animate="show"
                      exit={{ opacity: 0, y: -10, transition: { duration: 0.18 } }}
                      variants={{ show: { transition: { staggerChildren: reduce ? 0 : 0.03 } } }}
                    >
                      <div className="flex flex-wrap justify-center gap-x-[1.6cqw] font-[Merriweather,serif] text-[length:clamp(13px,5.4cqw,30px)] font-bold leading-tight text-white">
                        {slide.title.split(" ").map((w, i) => (
                          <motion.span
                            key={i}
                            className="inline-block"
                            variants={{ hide: { opacity: 0, y: 18, rotateX: -80 }, show: { opacity: 1, y: 0, rotateX: 0 } }}
                          >
                            {w}
                          </motion.span>
                        ))}
                      </div>
                      <motion.div
                        className="text-[length:clamp(10px,2.9cqw,16px)] leading-snug text-white/80"
                        variants={{ hide: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}
                      >
                        {slide.desc}
                      </motion.div>
                      {slide.href && (
                        <motion.div variants={{ hide: { opacity: 0, scale: 0.7 }, show: { opacity: 1, scale: 1 } }}>
                          <Link
                            to={slide.href}
                            className="mt-[0.5cqw] inline-flex items-center gap-1 rounded-full px-3 py-1 text-[length:clamp(10px,2.6cqw,14px)] font-bold text-[#00171f] transition-transform hover:scale-105"
                            style={{ background: slide.hue }}
                          >
                            Explore now <ArrowUpRight size={14} aria-hidden="true" />
                          </Link>
                        </motion.div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
                {/* har nayi service par screen par chamak */}
                {open && <span key={index} aria-hidden="true" className="ny-sweep pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-transparent via-white/25 to-transparent" />}
              </div>
            </div>
            {/* lid ka bahar wala hissa + logo */}
            <div className="absolute inset-0 flex items-center justify-center rounded-t-[4%] bg-gradient-to-br from-white via-[#dfe5ec] to-[#aab4c0] [backface-visibility:hidden] [transform:rotateY(180deg)_translateZ(2px)]">
              <img src="/logo1.png" alt="MakeOlix" width="220" height="80" className="w-[48%] rotate-180 object-contain" />
            </div>
          </motion.div>

          {/* keyboard wala base */}
          <div aria-hidden="true" className="absolute left-0 top-full flex h-full w-full origin-top flex-col items-center gap-[4%] rounded-b-[5%] border-b-[6px] border-[#7d8896] bg-gradient-to-b from-[#aeb8c4] to-[#dde3ea] p-[3%] [transform:rotateX(90deg)]">
            <div className="grid h-[55%] w-[92%] grid-cols-12 grid-rows-5 gap-[1%] rounded-md bg-[#8b96a3] p-[1%]">
              {Array.from({ length: 60 }, (_, i) => <span key={i} className="rounded-[2px] bg-[#1d252e]" />)}
            </div>
            <div className="h-[30%] w-[34%] rounded-md border border-[#8b96a3] bg-[#cbd3dc]" />
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

/* dori se latakte 2027 ke gole */
function Ornament({ digit, length, delay, className = "" }) {
  return (
    <div className={`ny-swing flex flex-col items-center ${className}`} style={{ animationDelay: `${delay}s` }}>
      <span className="w-px bg-gradient-to-b from-transparent to-[#ffd27a]" style={{ height: length }} />
      <span className="h-1.5 w-3 rounded-sm bg-[#b98a35]" />
      <span className="flex size-9 items-center justify-center rounded-full bg-[radial-gradient(circle_at_30%_30%,#fff3cf,#ffd27a_45%,#b9822d)] text-lg font-black text-[#00171f] shadow-[0_0_18px_#ffd27a88] xl:size-12 xl:text-2xl">
        {digit}
      </span>
    </div>
  );
}

function Countdown() {
  const target = new Date(2027, 0, 1).getTime();
  const [now, setNow] = useState(Date.now);
  const left = Math.max(0, target - now);

  useEffect(() => {
    if (!left) return;
    const id = setTimeout(() => setNow(Date.now()), 1000);
    return () => clearTimeout(id);
  }, [now, left]);

  if (!left) return <div className="mt-6 font-bold text-[#ffd27a]">2027 is here. Let’s grow together.</div>;

  const s = Math.floor(left / 1000);
  const units = [["Days", Math.floor(s / 86400)], ["Hours", Math.floor(s / 3600) % 24], ["Mins", Math.floor(s / 60) % 60], ["Secs", s % 60]];

  return (
    <div role="timer" aria-label="Time left until 2027" className="mt-6 flex justify-center gap-2 lg:justify-start">
      {units.map(([label, value]) => (
        <div key={label} className="w-16 rounded-xl border border-[#ffd27a]/30 bg-white/5 py-2 text-center">
          <div className="text-2xl font-bold tabular-nums text-[#ffd27a]">{String(value).padStart(2, "0")}</div>
          <div className="text-xs text-white/70">{label}</div>
        </div>
      ))}
    </div>
  );
}

export default function NewYearHero() {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const fireworks = useRef(null);

  /* page load: band laptop -> jhatke se open -> pataake -> services */
  useEffect(() => {
    if (reduce) {
      setOpen(true);
      setReady(true);
      return;
    }
    const a = setTimeout(() => setOpen(true), 900);
    const b = setTimeout(() => {
      setReady(true);
      fireworks.current?.celebrate();
    }, 1700);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [reduce]);

  useEffect(() => {
    if (!ready || paused || reduce) return;
    const id = setTimeout(() => setIndex((i) => (i + 1) % SLIDES.length), SLIDE_MS);
    return () => clearTimeout(id);
  }, [index, ready, paused, reduce]);

  const onClick = useCallback((e) => {
    if (!e.target.closest("a,button")) fireworks.current?.burst(e.clientX, e.clientY);
  }, []);

  return (
    <section
      aria-labelledby="ny-title"
      onClick={onClick}
      className="relative isolate flex min-h-[100svh] w-full items-center overflow-hidden bg-[radial-gradient(ellipse_at_70%_30%,var(--blue-1),var(--bg-main)_65%)] text-[var(--white)]"
    >
      <style>{CSS}</style>
      <Fireworks apiRef={fireworks} reduce={reduce} />

      {/* bade screen: dono kinaaron par latakta 2027 */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-3 top-0 hidden justify-between min-[1440px]:flex">
        <div className="flex gap-1">
          <Ornament digit="2" length={130} delay={0} />
          <Ornament digit="0" length={200} delay={-1.2} />
        </div>
        <div className="flex gap-1">
          <Ornament digit="2" length={190} delay={-0.6} />
          <Ornament digit="7" length={120} delay={-2} />
        </div>
      </div>

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-10 px-5 pb-10 pt-24 sm:px-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="ny-rise text-center lg:text-left">
          <div aria-hidden="true" className="mb-4 flex justify-center gap-3 min-[1440px]:hidden lg:justify-start">
            {["2", "0", "2", "7"].map((d, i) => (
              <Ornament key={i} digit={d} length={i % 2 ? 34 : 18} delay={-i * 0.7} />
            ))}
          </div>
          <h4 className="text-[#ffd27a]"><Rich text={COPY.greeting} /></h4>
          <h1 id="ny-title" className="mt-3 !leading-[1.3] text-[var(--white)]"><Rich text={COPY.title} /></h1>
          <p className="mx-auto mt-4 max-w-xl text-white/80 lg:mx-0"><Rich text={COPY.intro} /></p>
          <div className="mt-6 flex flex-wrap justify-center gap-4 lg:justify-start">
            <Button href="/contact-us">Plan my 2027</Button>
            <Button href="/about-us" variant="outline">About MakeOlix</Button>
          </div>
          <Countdown />
        </div>

        <div
          onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
          onPointerLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <Laptop index={index} open={open} ready={ready} reduce={reduce} />

          {/* chhote dots: service badalne ke liye */}
          <div className="relative mt-4 flex justify-center gap-1">
            {SLIDES.map(({ title, hue, Icon }, i) => (
              <button
                key={title}
                type="button"
                aria-label={title}
                title={title}
                aria-pressed={index === i}
                onClick={() => setIndex(i)}
                className="relative flex size-10 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-white/15 bg-white/5 transition hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-white"
                style={index === i ? { borderColor: hue, boxShadow: `0 0 16px ${hue}88` } : undefined}
              >
                <Icon size={17} style={{ color: hue }} aria-hidden="true" />
                {index === i && ready && !paused && !reduce && (
                  <span className="ny-fill absolute inset-x-0 bottom-0 h-1" style={{ background: hue }} />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}