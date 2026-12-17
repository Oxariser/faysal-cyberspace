import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import emailjs from "@emailjs/browser";
import {
  ArrowUpRight, Award, Facebook, Github, Linkedin, Mail, Menu, Send,
  ShieldCheck, X,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const REDUCED = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const NAV = [
  { id: "about", label: "ABOUT" },
  { id: "skills", label: "SKILLS" },
  { id: "work", label: "WORK" },
  { id: "platforms", label: "PLATFORMS" },
  { id: "contact", label: "CONTACT" },
];

const SKILLS = [
  { name: "Python", level: 85, note: "Scripting and security tooling." },
  { name: "Prompt Engineering", level: 85, note: "Working with AI systems day to day." },
  { name: "Web Development", level: 80, note: "React, TypeScript and Tailwind builds." },
  { name: "Burp Suite", level: 80, note: "Web application testing workflow." },
  { name: "Web Security", level: 80, note: "Finding and fixing web weaknesses." },
  { name: "Wireshark", level: 75, note: "Packet capture and traffic analysis." },
  { name: "Network Security", level: 75, note: "How networks break, and how they hold." },
  { name: "Penetration Testing", level: 70, note: "Hands-on offensive testing practice." },
  { name: "Vulnerability Assessment", level: 70, note: "Scanning, triage and reporting." },
  { name: "AI Security", level: 60, note: "Securing AI features and the data behind them." },
  { name: "Cloud Security", level: 55, note: "Cloud setups, access and exposure." },
];

const STACK = [
  "React", "TypeScript", "Tailwind CSS", "Python", "Burp Suite", "Wireshark",
  "TryHackMe", "Hack The Box", "Vercel", "GitHub", "Supabase", "GSAP",
];

/* ---------- background canvas: capped, throttled, static under reduced motion ---------- */
function BgCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let w = 0, h = 0, raf = 0, last = 0, t = Math.random() * 100;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    // pre-rendered smoke sprite (no per-frame gradients)
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 256;
    const sctx = sprite.getContext("2d")!;
    const g = sctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(237,28,64,0.16)");
    g.addColorStop(0.55, "rgba(140,15,40,0.07)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    sctx.fillStyle = g;
    sctx.fillRect(0, 0, 256, 256);

    const resize = () => {
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const draw = () => {
      ctx.fillStyle = "#050505";
      ctx.fillRect(0, 0, w, h);
      // HUD dot grid
      ctx.fillStyle = "rgba(255,255,255,0.05)";
      const step = 44;
      for (let x = step; x < w; x += step)
        for (let y = step; y < h; y += step) ctx.fillRect(x, y, 1.4, 1.4);
      // slow red smoke, kept faint and away from centre text
      const blobs = [
        { x: w * 0.86, y: h * 0.18, r: Math.min(w, 720), p: 0 },
        { x: w * 0.08, y: h * 0.82, r: Math.min(w, 620), p: 2.4 },
        { x: w * 0.95, y: h * 0.9, r: Math.min(w, 520), p: 4.1 },
      ];
      for (const b of blobs) {
        const dx = Math.sin(t * 0.11 + b.p) * 46;
        const dy = Math.cos(t * 0.09 + b.p) * 34;
        ctx.drawImage(sprite, b.x + dx - b.r / 2, b.y + dy - b.r / 2, b.r, b.r);
      }
    };
    resize();
    draw();
    if (REDUCED()) {
      const onR = () => { resize(); draw(); };
      window.addEventListener("resize", onR);
      return () => window.removeEventListener("resize", onR);
    }
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (document.hidden || now - last < 33) return; // ~30fps cap
      last = now;
      t += 0.033;
      draw();
    };
    raf = requestAnimationFrame(loop);
    window.addEventListener("resize", resize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={ref} className="bg-canvas" aria-hidden="true" />;
}

/* ---------- HUD reticle cursor (Sentryon-derived) ---------- */
function HudCursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || REDUCED()) return;
    if (!window.matchMedia("(pointer: fine) and (hover: hover)").matches) return;
    // Native cursor is hidden only from here: reticle mounted + fine pointer proven.
    document.documentElement.classList.add("hud-cursor");
    const xTo = gsap.quickTo(el, "x", { duration: 0.12, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.12, ease: "power3.out" });
    gsap.set(el, { x: -100, y: -100 });
    let seen = false;
    const move = (e: PointerEvent) => {
      if (!seen) { seen = true; gsap.set(el, { x: e.clientX, y: e.clientY }); }
      else { xTo(e.clientX); yTo(e.clientY); }
      const t = e.target as HTMLElement;
      const typing = !!t.closest("input, textarea, select");
      el.classList.toggle("on", !typing);
    };
    const down = () => el.classList.add("pressing");
    const up = () => el.classList.remove("pressing");
    const leave = () => el.classList.remove("on");
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    document.documentElement.addEventListener("mouseleave", leave);
    return () => {
      document.documentElement.classList.remove("hud-cursor");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      document.documentElement.removeEventListener("mouseleave", leave);
    };
  }, []);
  return (
    <div ref={ref} className="hud-reticle" aria-hidden="true">
      <svg viewBox="0 0 46 46">
        <circle className="ring" cx="23" cy="23" r="15" />
        <path className="tick" d="M23 1v9M23 36v9M1 23h9M36 23h9" />
        <circle className="dot" cx="23" cy="23" r="1.8" />
      </svg>
    </div>
  );
}

/* ---------- DecryptedText-style eyebrow (React Bits moment, themed) ---------- */
function Decrypted({ text }: { text: string }) {
  const [out, setOut] = useState(text);
  useEffect(() => {
    if (REDUCED()) return;
    const chars = "ABCDEF0123456789/<>{}#$";
    let frame = 0;
    const id = window.setInterval(() => {
      frame += 1;
      const solved = Math.floor(frame / 2);
      setOut(
        text.split("").map((c, i) =>
          c === " " || i < solved ? c : chars[Math.floor(Math.random() * chars.length)],
        ).join(""),
      );
      if (solved >= text.length) { setOut(text); window.clearInterval(id); }
    }, 34);
    return () => window.clearInterval(id);
  }, [text]);
  return <span aria-label={text}><span aria-hidden="true">{out}</span></span>;
}

function Rotator() {
  const words = ["DEFEND.", "DETECT.", "RESPOND."];
  const [i, setI] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (REDUCED()) return;
    const id = window.setInterval(() => setI((v) => (v + 1) % words.length), 2100);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (ref.current && !REDUCED())
      gsap.fromTo(ref.current, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: "power3.out" });
  }, [i]);
  return <span ref={ref} className="rotator">{words[i]}</span>;
}

/* ---------- Reflective founder ID card ---------- */
function IdCard() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || REDUCED() || !window.matchMedia("(pointer: fine)").matches) return;
    const rx = gsap.quickTo(el, "rotationX", { duration: 0.5, ease: "power3" });
    const ry = gsap.quickTo(el, "rotationY", { duration: 0.5, ease: "power3" });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      ry((px - 0.5) * 14); rx((0.5 - py) * 12);
      el.style.setProperty("--gx", `${px * 100}%`);
      el.style.setProperty("--gy", `${py * 100}%`);
    };
    const leave = () => { rx(0); ry(0); };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, []);
  return (
    <div className="id-card-wrap" data-reveal>
      <div ref={ref} className="id-card">
        <div className="id-glare" aria-hidden="true" />
        <div className="id-top">
          <img src="/sentryon-shield.svg" alt="Sentryon shield logo" />
          <span>FOUNDER ID</span>
        </div>
        <img className="id-photo" src="/fahim-portrait.svg" alt="Fahim Faysal, Founder of Sentryon" loading="lazy" />
        <div className="id-name">
          <h3>Fahim Faysal</h3>
          <p>Founder — Sentryon</p>
        </div>
        <div className="id-foot">
          <span>4827 1935 2601</span>
          <span>0XARISER</span>
        </div>
      </div>
    </div>
  );
}

/* ---------- typed terminal (sample-labelled) ---------- */
const TERM: { cmd?: string; out?: string; ok?: boolean }[] = [
  { cmd: "whoami" },
  { out: "fahim_faysal — founder, sentryon" },
  { cmd: "cat scope.txt" },
  { out: "defend / detect / respond" },
  { cmd: "recon --target example.com" },
  { out: "ports scanned · services mapped · surface noted" },
  { cmd: "report --format plain" },
  { out: "findings written so a client can act on them", ok: true },
  { cmd: "status" },
  { out: "building sentryon — www.sentryon.cv", ok: true },
];
function Terminal() {
  const [lines, setLines] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (REDUCED()) {
      setLines(TERM.map((l) => (l.cmd ? `$ ${l.cmd}` : l.out!)));
      setDone(true);
      return;
    }
    let started = false;
    const timers: number[] = [];
    const io = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting || started) return;
      started = true;
      let delay = 250;
      TERM.forEach((l, idx) => {
        const full = l.cmd ? `$ ${l.cmd}` : l.out!;
        if (l.cmd) {
          for (let c = 1; c <= full.length; c++) {
            const slice = full.slice(0, c);
            timers.push(window.setTimeout(() => {
              setLines((prev) => { const n = [...prev]; n[idx] = slice; return n; });
            }, delay + c * 42));
          }
          delay += full.length * 42 + 340;
        } else {
          timers.push(window.setTimeout(() => {
            setLines((prev) => { const n = [...prev]; n[idx] = full; return n; });
          }, delay));
          delay += 420;
        }
      });
      timers.push(window.setTimeout(() => setDone(true), delay));
    }, { threshold: 0.35 });
    io.observe(el);
    return () => { io.disconnect(); timers.forEach(clearTimeout); };
  }, []);
  return (
    <div>
      <div ref={ref} className="terminal" data-reveal>
        <div className="term-head"><i /><i /><i /><span>FAHIM@SENTRYON — PROCESS</span></div>
        <div className="term-body" aria-label="Sample terminal session showing how Fahim works">
          {TERM.map((l, i) => {
            const text = lines[i];
            if (!text) return null;
            const cls = l.cmd ? "cmd" : l.ok ? "ok" : "out";
            const shown = l.cmd ? text.replace(/^\$ /, "") : text;
            return <div key={i} className={cls}>{shown}</div>;
          })}
          {!done && <span className="term-caret" aria-hidden="true" />}
          {done && <div className="cmd"><span className="term-caret" aria-hidden="true" /></div>}
        </div>
      </div>
      <p className="term-note">Sample session — illustrative, no client data</p>
    </div>
  );
}

/* ---------- contact form (existing EmailJS route kept working) ---------- */
function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [state, setState] = useState<"idle" | "sending" | "ok" | "err">("idle");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("sending");
    try {
      await emailjs.send(
        "service_hrailyz",
        "template_rffen54",
        {
          from_name: form.name, from_email: form.email,
          subject: form.subject, message: form.message, to_name: "Fahim Faysal",
        },
        "NkJ8Aed5NjRMkh67a",
      );
      setState("ok");
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch {
      setState("err");
    }
  };
  const set = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));
  return (
    <form className="contact-form" onSubmit={submit} data-reveal>
      <div className="field">
        <label htmlFor="cf-name">Your name</label>
        <input id="cf-name" required value={form.name} onChange={set("name")} autoComplete="name" />
      </div>
      <div className="field">
        <label htmlFor="cf-email">Your email</label>
        <input id="cf-email" type="email" required value={form.email} onChange={set("email")} autoComplete="email" />
      </div>
      <div className="field">
        <label htmlFor="cf-subject">Subject</label>
        <input id="cf-subject" required value={form.subject} onChange={set("subject")} />
      </div>
      <div className="field">
        <label htmlFor="cf-message">Message</label>
        <textarea id="cf-message" rows={5} required value={form.message} onChange={set("message")} />
      </div>
      <button className="btn btn-red" type="submit" disabled={state === "sending"} style={{ justifySelf: "start" }}>
        <Send size={15} /> {state === "sending" ? "SENDING…" : "SEND MESSAGE"}
      </button>
      {state === "ok" && <p className="form-msg ok" role="status">Message sent. I will get back to you.</p>}
      {state === "err" && (
        <p className="form-msg err" role="alert">
          That did not go through. Email me directly at sentryonltd@outlook.com.
        </p>
      )}
    </form>
  );
}

export default function App() {
  const rootRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const linksRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const movePill = (id: string) => {
    const nav = linksRef.current, pill = pillRef.current;
    if (!nav || !pill) return;
    const a = nav.querySelector<HTMLElement>(`a[data-id="${id}"]`);
    if (!a) { gsap.to(pill, { opacity: 0, duration: 0.25 }); return; }
    gsap.to(pill, {
      x: a.offsetLeft, width: a.offsetWidth, opacity: 1,
      duration: REDUCED() ? 0 : 0.55, ease: "power3.out",
    });
  };

  const goTo = (id: string) => {
    setMenuOpen(false);
    if (id === "top") setActive("");
    const target = document.getElementById(id);
    if (!target) return;
    const jump = () => {
      if (lenisRef.current) lenisRef.current.scrollTo(target, { offset: -84, immediate: true });
      else window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 84 });
    };
    if (REDUCED()) { jump(); return; }
    const blob = document.querySelector<HTMLElement>(".blob-wipe");
    if (!blob) { jump(); return; }
    gsap.timeline()
      .set(blob, { visibility: "visible" })
      .fromTo(blob,
        { clipPath: "circle(0% at 50% 50%)" },
        { clipPath: "circle(75% at 50% 50%)", duration: 0.42, ease: "power2.in" })
      .add(jump)
      .to(blob, { clipPath: "circle(0% at 50% 50%)", duration: 0.5, ease: "power2.out" }, "+=0.05")
      .set(blob, { visibility: "hidden" });
  };

  useEffect(() => { movePill(active); }, [active]);
  useEffect(() => {
    const onResize = () => movePill(active);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  useEffect(() => {
    const reduced = REDUCED();
    if (reduced) document.documentElement.classList.add("no-motion");

    let lenis: Lenis | null = null;
    let tickerFn: ((t: number) => void) | null = null;
    if (!reduced) {
      lenis = new Lenis({ duration: 1.35, smoothWheel: true });
      lenisRef.current = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      tickerFn = (t: number) => lenis!.raf(t * 1000);
      gsap.ticker.add(tickerFn);
      gsap.ticker.lagSmoothing(0);
    }

    const ctx = gsap.context(() => {
      // progress bar
      gsap.to(".progress-bar", {
        scaleX: 1, ease: "none",
        scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.4 },
      });

      if (!reduced) {
        // hero entrance — mask reveal, lines stagger
        gsap.timeline({ defaults: { ease: "power4.out" } })
          .from(".hero h1 .line > span", { yPercent: 112, duration: 0.95, stagger: 0.12 })
          .from(".hero .eyebrow, .hero-role, .hero-copy, .hero-actions, .hero-meta",
            { y: 26, opacity: 0, duration: 0.7, stagger: 0.09 }, "-=0.55")
          .from(".portrait-frame", { y: 44, opacity: 0, duration: 0.9 }, "-=0.6");

        // hero scroll scrub (pin on wider screens, parallax only on phones)
        const mm = gsap.matchMedia();
        mm.add("(min-width: 768px)", () => {
          gsap.timeline({
            scrollTrigger: {
              trigger: ".hero", start: "top top", end: "+=55%",
              pin: true, scrub: 0.8, anticipatePin: 1,
            },
          })
            .to(".hero-copy-block", { y: -70, opacity: 0.12, ease: "none" }, 0)
            .to(".portrait-frame", { y: 56, scale: 0.965, ease: "none" }, 0)
            .to(".scroll-cue", { opacity: 0, ease: "none" }, 0);
        });
        mm.add("(max-width: 767px)", () => {
          gsap.to(".portrait-frame", {
            y: 34, ease: "none",
            scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.8 },
          });
          gsap.to(".scroll-cue", {
            opacity: 0, ease: "none",
            scrollTrigger: { trigger: ".hero", start: "top top", end: "+=240", scrub: true },
          });
        });

        // section reveals — once, transform/opacity only
        ScrollTrigger.batch("[data-reveal]", {
          start: "top 86%",
          once: true,
          onEnter: (els) => gsap.to(els, {
            opacity: 1, y: 0, duration: 0.85, stagger: 0.08, ease: "power3.out", overwrite: true,
          }),
        });
        gsap.set("[data-reveal]", { y: 34 });

        // skill bars + count-up (true existing levels only)
        document.querySelectorAll<HTMLElement>(".skill-card").forEach((card) => {
          const level = Number(card.dataset.level || 0);
          const fill = card.querySelector(".skill-fill");
          const pct = card.querySelector(".skill-pct-num");
          const obj = { v: 0 };
          gsap.timeline({
            scrollTrigger: { trigger: card, start: "top 88%", once: true },
          })
            .to(fill, { scaleX: level / 100, duration: 1.15, ease: "power3.out" }, 0)
            .to(obj, {
              v: level, duration: 1.15, ease: "power3.out",
              onUpdate: () => { if (pct) pct.textContent = String(Math.round(obj.v)); },
            }, 0);
        });

        // gentle parallax on flagged blocks
        document.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
          gsap.to(el, {
            y: Number(el.dataset.parallax || -30), ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.9 },
          });
        });
      } else {
        gsap.set("[data-reveal]", { opacity: 1, y: 0 });
        document.querySelectorAll<HTMLElement>(".skill-card").forEach((card) => {
          const level = Number(card.dataset.level || 0);
          const fill = card.querySelector<HTMLElement>(".skill-fill");
          const pct = card.querySelector(".skill-pct-num");
          if (fill) fill.style.transform = `scaleX(${level / 100})`;
          if (pct) pct.textContent = String(level);
        });
      }

      // hero has no nav item: clear the pill while it is in view
      ScrollTrigger.create({
        trigger: ".hero", start: "top 45%", end: "bottom 45%",
        onToggle: (self) => { if (self.isActive) setActive(""); },
      });
      // active nav section
      NAV.forEach(({ id }) => {
        ScrollTrigger.create({
          trigger: `#${id}`, start: "top 45%", end: "bottom 45%",
          onToggle: (self) => { if (self.isActive) setActive(id); },
        });
      });
    }, rootRef);

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    if (document.fonts?.ready) document.fonts.ready.then(refresh).catch(() => {});
    return () => {
      window.removeEventListener("load", refresh);
      ctx.revert();
      if (tickerFn) gsap.ticker.remove(tickerFn);
      lenis?.destroy();
      lenisRef.current = null;
    };
  }, []);

  // spotlight hover vars for skill cards
  useEffect(() => {
    const cards = document.querySelectorAll<HTMLElement>(".skill-card");
    const handlers: [HTMLElement, (e: PointerEvent) => void][] = [];
    cards.forEach((card) => {
      const fn = (e: PointerEvent) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
      };
      card.addEventListener("pointermove", fn);
      handlers.push([card, fn]);
    });
    return () => handlers.forEach(([c, fn]) => c.removeEventListener("pointermove", fn));
  }, []);

  return (
    <div ref={rootRef}>
      <BgCanvas />
      <HudCursor />
      <div className="progress-bar" aria-hidden="true" />
      <div className="blob-wipe" aria-hidden="true" />

      <header className="nav">
        <div className="wrap">
          <div className="nav-inner">
            <a className="brand" href="#top" onClick={(e) => { e.preventDefault(); goTo("top"); }}>
              <img src="/sentryon-shield.svg" alt="" />
              <span>FAHIM FAYSAL<small>FOUNDER — SENTRYON</small></span>
            </a>
            <nav className="nav-links" ref={linksRef} aria-label="Sections">
              <span ref={pillRef} className="nav-pill" aria-hidden="true" style={{ opacity: 0 }} />
              {NAV.map((n) => (
                <a key={n.id} data-id={n.id} href={`#${n.id}`}
                  className={active === n.id ? "active" : ""}
                  onClick={(e) => { e.preventDefault(); goTo(n.id); }}>
                  {n.label}
                </a>
              ))}
            </nav>
            <a className="btn btn-red nav-cta" href="https://www.sentryon.cv" target="_blank" rel="noreferrer">
              SENTRYON <ArrowUpRight size={14} />
            </a>
            <button className="menu-btn" aria-label="Open menu" aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}>
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu">
          <button className="mobile-close" aria-label="Close menu" onClick={() => setMenuOpen(false)}>
            <X size={20} />
          </button>
          {NAV.map((n, i) => (
            <a key={n.id} href={`#${n.id}`} onClick={(e) => { e.preventDefault(); goTo(n.id); }}>
              {n.label}<span>0{i + 1}</span>
            </a>
          ))}
          <a href="https://www.sentryon.cv" target="_blank" rel="noreferrer">
            SENTRYON<span>↗</span>
          </a>
          <a href="https://www.sentryon.cv/founder" target="_blank" rel="noreferrer">
            FOUNDER PAGE<span>↗</span>
          </a>
        </div>
      )}

      <main className="page" id="top">
        {/* HERO */}
        <section className="hero" style={{ paddingTop: 128 }}>
          <div className="wrap hero-grid">
            <div className="hero-copy-block">
              <p className="eyebrow"><Decrypted text="FOUNDER — SENTRYON" /></p>
              <h1 aria-label="Fahim Faysal">
                <span className="line"><span>FAHIM</span></span>
                <span className="line"><span className="red">FAYSAL</span></span>
              </h1>
              <p className="hero-role">
                I founded <b>Sentryon</b>.<span className="sep">/</span><Rotator />
              </p>
              <p className="hero-copy">
                Sentryon is the cybersecurity company I built and lead. My work sits on
                both sides of the line: testing systems the way an attacker would, then
                closing the gaps before someone else finds them.
              </p>
              <div className="hero-actions">
                <a className="btn btn-red" href="https://www.sentryon.cv" target="_blank" rel="noreferrer">
                  VISIT SENTRYON <ArrowUpRight size={15} />
                </a>
                <a className="btn btn-ghost" href="#work" onClick={(e) => { e.preventDefault(); goTo("work"); }}>
                  SEE THE WORK
                </a>
              </div>
              <div className="hero-meta">
                <span>ROLE <b>FOUNDER</b></span>
                <span>COMPANY <b>SENTRYON</b></span>
                <span>BASE <b>BANGLADESH · REMOTE</b></span>
              </div>
            </div>
            <div className="portrait-frame">
              <img src="/fahim-portrait.svg" alt="Fahim Faysal, Founder of Sentryon" fetchPriority="high" />
              <div className="portrait-tag"><b>●</b> FAHIM FAYSAL — FOUNDER</div>
            </div>
          </div>
          <div className="scroll-cue" aria-hidden="true">SCROLL<i /></div>
        </section>

        {/* MARQUEE */}
        <div className="marquee" aria-hidden="true">
          <div className="marquee-track">
            {[0, 1].map((half) => (
              <span key={half} style={{ display: "contents" }}>
                {STACK.map((s) => <span key={`${half}-${s}`}><b>◆</b>{s}</span>)}
              </span>
            ))}
          </div>
        </div>

        {/* ABOUT */}
        <section id="about">
          <div className="wrap">
            <div className="sec-head" data-reveal>
              <p className="eyebrow">01 — About</p>
              <h2>The founder<br />behind <span className="red">Sentryon</span></h2>
              <div className="rule" />
            </div>
            <div className="about-grid">
              <div className="about-copy" data-reveal>
                <p>
                  I am <b>Fahim Faysal</b>, founder of <b>Sentryon</b>. I started where most
                  security people start: taking systems apart to see how they work, on
                  TryHackMe, Hack The Box and in hands-on practice.
                </p>
                <p>
                  That turned into Sentryon, a cybersecurity company built around three
                  jobs: <b>defend</b> what clients run, <b>detect</b> what gets through,
                  and <b>respond</b> when something does. I lead the company and I still
                  do the technical work myself, from offensive testing to the site you
                  are reading now.
                </p>
                <p>
                  Outside Sentryon I contribute as an ambassador in the ResearchSec
                  community and keep sharpening the same skills this page lists. No
                  shortcuts. Test it, break it, fix it, write it down plainly.
                </p>
                <dl className="fact-rows">
                  <div><dt>Role</dt><dd>Founder, Sentryon</dd></div>
                  <div><dt>Focus</dt><dd>Offensive testing · Detection · Response</dd></div>
                  <div><dt>Community</dt><dd>ResearchSec Ambassador</dd></div>
                  <div><dt>Certification</dt><dd>CSCI — 2-month cybersecurity internship</dd></div>
                  <div><dt>Founder page</dt><dd><a href="https://www.sentryon.cv/founder" target="_blank" rel="noreferrer">sentryon.cv/founder ↗</a></dd></div>
                </dl>
              </div>
              <IdCard />
            </div>
          </div>
        </section>

        {/* SKILLS */}
        <section id="skills">
          <div className="wrap">
            <div className="sec-head" data-reveal>
              <p className="eyebrow">02 — Capabilities</p>
              <h2>Skills, <span className="red">rated honestly</span></h2>
              <p>These levels are my own working ratings, carried over from my earlier
                portfolio. They move when the work proves they should.</p>
              <div className="rule" />
            </div>
            <div className="skills-grid">
              {SKILLS.map((s) => (
                <article key={s.name} className="skill-card" data-level={s.level} data-reveal>
                  <div className="skill-top">
                    <h3>{s.name}</h3>
                    <span className="skill-pct"><span className="skill-pct-num">0</span>%</span>
                  </div>
                  <div className="skill-bar"><div className="skill-fill" /></div>
                  <p className="skill-note">{s.note}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* WORK */}
        <section id="work">
          <div className="wrap">
            <div className="sec-head" data-reveal>
              <p className="eyebrow">03 — Work</p>
              <h2>Flagship: <span className="red">Sentryon</span></h2>
              <div className="rule" />
            </div>

            <article className="flagship" data-reveal>
              <img className="shield-bg" src="/sentryon-shield.svg" alt="" aria-hidden="true" loading="lazy" />
              <span className="tag">Founder</span>
              <h3>Sentryon</h3>
              <p>
                The cybersecurity company I founded and lead. Sentryon helps organisations
                see their own systems the way an attacker does, then hardens what matters.
                I built its platform and site, and I run its security work end to end.
              </p>
              <div className="pillars">
                <div className="pillar">
                  <h4>DEFEND</h4>
                  <p>Hardening, secure configuration and closing known gaps before they are used.</p>
                </div>
                <div className="pillar">
                  <h4>DETECT</h4>
                  <p>Threat detection and monitoring, so intrusions surface early instead of late.</p>
                </div>
                <div className="pillar">
                  <h4>RESPOND</h4>
                  <p>Incident response with a clear head: contain, understand, recover, report.</p>
                </div>
              </div>
              <div className="flagship-actions">
                <a className="btn btn-red" href="https://www.sentryon.cv" target="_blank" rel="noreferrer">
                  WWW.SENTRYON.CV <ArrowUpRight size={15} />
                </a>
                <a className="btn btn-ghost" href="https://www.sentryon.cv/founder" target="_blank" rel="noreferrer">
                  FOUNDER PAGE <ArrowUpRight size={15} />
                </a>
              </div>
            </article>

            <div className="projects-grid">
              <article className="project-card" data-reveal>
                <span className="tag">Live</span>
                <h3>This portfolio</h3>
                <p>
                  Designed and built by me: React, TypeScript, GSAP scroll animation and a
                  HUD interface in Sentryon black and red. The page you are scrolling is
                  the proof of work.
                </p>
                <div className="chips"><span>React</span><span>TypeScript</span><span>GSAP</span><span>Tailwind CSS</span><span>Vercel</span></div>
              </article>
              <article className="project-card" data-reveal>
                <span className="tag grey">Planned</span>
                <h3>Vulnerability scanner tool</h3>
                <p>A Python-based scanner for web applications. Planned, not shipped yet,
                  and labelled that way until it is.</p>
                <div className="chips"><span>Python</span><span>Web security</span></div>
              </article>
              <article className="project-card" data-reveal>
                <span className="tag grey">In research</span>
                <h3>Network security monitor</h3>
                <p>Researching a monitoring tool that flags suspicious activity on a
                  network early. Still in the research stage.</p>
                <div className="chips"><span>Network security</span><span>Detection</span></div>
              </article>
              <article className="project-card" data-reveal>
                <span className="tag grey">Ongoing</span>
                <h3>CTF challenge solutions</h3>
                <p>Write-ups and solutions from capture-the-flag practice, documented as
                  I work through them.</p>
                <div className="chips"><span>CTF</span><span>Write-ups</span></div>
              </article>
            </div>
          </div>
        </section>

        {/* PLATFORMS */}
        <section id="platforms">
          <div className="wrap">
            <div className="sec-head" data-reveal>
              <p className="eyebrow">04 — Platforms &amp; credentials</p>
              <h2>Where I <span className="red">train and contribute</span></h2>
              <div className="rule" />
            </div>
            <div className="platforms">
              <article className="platform" data-reveal>
                <img src="/logos/tryhackme.png" alt="TryHackMe logo" loading="lazy" />
                <h3>TryHackMe</h3>
                <p>Active learner with multiple rooms completed.</p>
              </article>
              <article className="platform" data-reveal>
                <img src="/logos/hackthebox.png" alt="Hack The Box logo" loading="lazy" />
                <h3>Hack The Box</h3>
                <p>Practicing penetration testing skills against real machines.</p>
              </article>
              <article className="platform" data-reveal>
                <img src="/logos/researchsec.png" alt="ResearchSec logo" loading="lazy" />
                <h3>ResearchSec</h3>
                <p>Ambassador contributing to a research-driven cybersecurity community.</p>
              </article>
            </div>
            <div className="cred-row">
              <article className="cred" data-reveal>
                <Award size={22} />
                <div>
                  <h3>CSCI certification</h3>
                  <p>Completed a 2-month cybersecurity internship with CSCI certification.</p>
                </div>
              </article>
              <article className="cred" data-reveal>
                <ShieldCheck size={22} />
                <div>
                  <h3>Secure Byte Ambassador</h3>
                  <p>Ambassador work alongside my ResearchSec community role.</p>
                </div>
              </article>
            </div>

            <div style={{ marginTop: 72 }} data-parallax="-14">
              <div className="sec-head" data-reveal style={{ marginBottom: 28 }}>
                <p className="eyebrow">How I work</p>
                <h2 style={{ fontSize: "clamp(28px,4.5vw,42px)" }}>Scope. Test. <span className="red">Report plainly.</span></h2>
              </div>
              <Terminal />
            </div>
          </div>
        </section>

        {/* CONTACT */}
        <section id="contact">
          <div className="wrap">
            <div className="sec-head" data-reveal>
              <p className="eyebrow">05 — Contact</p>
              <h2>Talk to <span className="red">the founder</span></h2>
              <p>Security work, collaboration, or a straight question about Sentryon.
                Write to me directly. I read everything myself.</p>
              <div className="rule" />
            </div>
            <div className="contact-grid">
              <div data-reveal>
                <div className="contact-links">
                  <a className="contact-link" href="mailto:sentryonltd@outlook.com">
                    <Mail size={20} />
                    <span><small>Sentryon email</small><b>sentryonltd@outlook.com</b></span>
                  </a>
                  <a className="contact-link" href="mailto:fahimfaysal127@gmail.com">
                    <Mail size={20} />
                    <span><small>Personal email</small><b>fahimfaysal127@gmail.com</b></span>
                  </a>
                  <a className="contact-link" href="https://www.sentryon.cv" target="_blank" rel="noreferrer">
                    <ShieldCheck size={20} />
                    <span><small>Company</small><b>www.sentryon.cv</b></span>
                  </a>
                  <a className="contact-link" href="https://github.com/Oxariser" target="_blank" rel="noreferrer">
                    <Github size={20} />
                    <span><small>GitHub</small><b>github.com/Oxariser</b></span>
                  </a>
                  <a className="contact-link" href="https://linkedin.com/in/oxariser" target="_blank" rel="noreferrer">
                    <Linkedin size={20} />
                    <span><small>LinkedIn</small><b>linkedin.com/in/oxariser</b></span>
                  </a>
                  <a className="contact-link" href="https://facebook.com/0xAriser" target="_blank" rel="noreferrer">
                    <Facebook size={20} />
                    <span><small>Facebook</small><b>facebook.com/0xAriser</b></span>
                  </a>
                </div>
                <div className="status-box">
                  STATUS — <b>FOUNDER, SENTRYON</b><br />
                  AVAILABLE FOR REMOTE OPPORTUNITIES<br />
                  USUAL RESPONSE — WITHIN 24 HOURS
                </div>
              </div>
              <ContactForm />
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap foot">
          <div className="foot-brand">
            <img src="/sentryon-shield.svg" alt="" />
            <span>FAHIM FAYSAL — FOUNDER OF SENTRYON</span>
          </div>
          <small>
            <a href="https://www.sentryon.cv" target="_blank" rel="noreferrer">SENTRYON.CV</a>
            {"  ·  "}
            <a href="https://www.sentryon.cv/founder" target="_blank" rel="noreferrer">FOUNDER</a>
            {"  ·  "}
            <a href="mailto:sentryonltd@outlook.com">SENTRYONLTD@OUTLOOK.COM</a>
          </small>
        </div>
      </footer>
    </div>
  );
}
