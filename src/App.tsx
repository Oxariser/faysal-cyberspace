import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import emailjs from "@emailjs/browser";
import {
  ArrowUpRight, Award, BadgeCheck, Facebook, Github, Linkedin, Mail, Medal, Menu,
  Send, ShieldCheck, Trophy, X,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const REDUCED = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const NAV = [
  { id: "about", label: "ABOUT" },
  { id: "skills", label: "SKILLS" },
  { id: "platforms", label: "PLATFORMS" },
  { id: "work", label: "WORK" },
  { id: "contact", label: "CONTACT" },
];

const SKILLS = [
  { name: "Python", group: "Building & AI", level: 85, note: "Scripting and security tooling." },
  { name: "Prompt Engineering", group: "Building & AI", level: 85, note: "Working with AI systems day to day." },
  { name: "Web Development", group: "Building & AI", level: 80, note: "React, TypeScript and Tailwind builds." },
  { name: "Burp Suite", group: "Security practice", level: 80, note: "Web application testing workflow." },
  { name: "Web Security", group: "Security practice", level: 80, note: "Finding and fixing web weaknesses." },
  { name: "Wireshark", group: "Security practice", level: 75, note: "Packet capture and traffic analysis." },
  { name: "Network Security", group: "Security practice", level: 75, note: "How networks break, and how they hold." },
  { name: "Penetration Testing", group: "Security practice", level: 70, note: "Hands-on offensive testing practice." },
  { name: "Vulnerability Assessment", group: "Security practice", level: 70, note: "Scanning, triage and reporting." },
  { name: "AI Security", group: "Security practice", level: 60, note: "Securing AI features and the data behind them." },
  { name: "Cloud Security", group: "Security practice", level: 55, note: "Cloud setups, access and exposure." },
];

const STACK = [
  "Penetration Testing", "Web Security", "Python", "React", "TypeScript",
  "Tailwind CSS", "Burp Suite", "Wireshark", "Network Security",
  "Prompt Engineering", "AI Security", "Cloud Security", "TryHackMe",
  "Hack The Box", "CTF", "Vercel", "GitHub", "Supabase", "GSAP",
];

/* ---------- TryHackMe achievements ----------
   Values checked read-only on the partner side (Ayanokoji) 2027-01-02 at
   sir's direction; Jin woo never accesses TryHackMe. Silver League 1st-place
   badge is NOT earned yet — wording is "currently 1st", never "Winner".
   No TryHackMe certificate is held; Advent of Cyber 2026 was completed
   24/24 (2026-12-29) with no certificate issued, so it is shown as a
   completion fact only. Badge: official static badge image loaded by the
   visitor's browser with a fresh YYYYMMDD cache-bust each day. */
const TRYHACKME_ACHIEVEMENT = {
  topPercent: "4",
  asOf: "2 Jan 2027",
  rankTitle: "Mage",
  level: "Level 9 [0x9]",
  capabilityScore: "54",
  highestStreak: "19",
  league: "Silver League",
  leagueStanding: "currently 1st",
  leaguePoints: "6,284",
  advent: "Advent of Cyber 2026 — 24/24 completed",
  badgeImageUrl:
    "https://cdn-images.tryhackme.com/public-profile/0xAriser/badge-b93567a7bf7f.png",
  /* Supplied by sir himself, 2026-12-31 — link only, never fetched by agent. */
  profileUsername: "0xAriser",
  profileUrl: "https://tryhackme.com/p/0xAriser",
};

function TryHackMeProfileLink() {
  return (
    <a
      className="thm-profile-link"
      href={TRYHACKME_ACHIEVEMENT.profileUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`View Fahim Faysal's TryHackMe profile, @${TRYHACKME_ACHIEVEMENT.profileUsername} (opens in a new tab)`}
    >
      <span>View profile · @{TRYHACKME_ACHIEVEMENT.profileUsername}</span>
      <span className="thm-profile-arrow" aria-hidden="true">↗</span>
    </a>
  );
}

function TryHackMeBadge() {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  const now = new Date();
  const day = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  return (
    <div className="thm-badge">
      <img
        src={`${TRYHACKME_ACHIEVEMENT.badgeImageUrl}?v=${day}`}
        alt="Fahim Faysal's official TryHackMe profile badge"
        loading="lazy"
        onError={() => setFailed(true)}
      />
    </div>
  );
}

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
  const words = ["PENETRATION TESTING.", "WEB SECURITY.", "PYTHON.", "REACT."];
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

/* ---------- Reflective personal ID card ---------- */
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
          <img className="id-mark" src="/ff-logo.svg" alt="Fahim Faysal FF logo" />
          <span>PERSONAL CV</span>
        </div>
        <img className="id-photo" src="/fahim-portrait.svg" alt="Fahim Faysal" loading="lazy" />
        <div className="id-name">
          <h3>Fahim Faysal</h3>
          <p>Cybersecurity · Web Development</p>
          <small>Founder — Sentryon</small>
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
  { out: "fahim_faysal — 0xariser" },
  { cmd: "cat focus.txt" },
  { out: "penetration testing · web security · python · react" },
  { cmd: "train --platforms" },
  { out: "tryhackme · hack the box · ctf practice" },
  { cmd: "recon --target example.com" },
  { out: "ports scanned · services mapped · surface noted" },
  { cmd: "report --format plain" },
  { out: "findings written so people can act on them", ok: true },
  { cmd: "status" },
  { out: "open to remote opportunities", ok: true },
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
        <div className="term-head"><i /><i /><i /><span>FAHIM@0XARISER — HOW I WORK</span></div>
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
          That did not go through. Email me directly at fahimfaysal127@gmail.com.
        </p>
      )}
    </form>
  );
}

export default function App() {
  const rootRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const hoverPillRef = useRef<HTMLSpanElement>(null);
  const hoverOnRef = useRef(false);
  const ctaRef = useRef<HTMLAnchorElement>(null);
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

  // Hover pill: glides between nav items following the pointer/focus,
  // stretching slightly in the direction of travel (liquid morph). Distinct
  // from the solid scroll-active pill; hovering the active item intensifies
  // that pill instead of stacking a second one. Transform/opacity only,
  // rects measured on enter (offsetLeft/Width), never per frame.
  const hoverTo = (id: string, el: HTMLElement) => {
    const hp = hoverPillRef.current, pill = pillRef.current;
    if (!hp) return;
    if (id === active) {
      gsap.to(hp, { opacity: 0, scale: 0.92, duration: 0.18, overwrite: "auto" });
      pill?.classList.add("pill-hot");
      return;
    }
    pill?.classList.remove("pill-hot");
    const x = el.offsetLeft, width = el.offsetWidth;
    if (REDUCED() || !hoverOnRef.current) {
      gsap.set(hp, { x, width, scaleX: 1, scale: 1 });
      gsap.to(hp, { opacity: 1, duration: REDUCED() ? 0 : 0.22, overwrite: "auto" });
    } else {
      const dx = x - (gsap.getProperty(hp, "x") as number);
      const stretch = Math.min(Math.abs(dx) / 260, 0.38);
      gsap.timeline({ defaults: { overwrite: "auto" } })
        .to(hp, {
          x, width, opacity: 1, scale: 1, scaleX: 1 + stretch,
          transformOrigin: dx >= 0 ? "0% 50%" : "100% 50%",
          duration: 0.34, ease: "power3.out",
        })
        .to(hp, { scaleX: 1, duration: 0.42, ease: "elastic.out(1, 0.55)" }, "-=0.12");
    }
    hoverOnRef.current = true;
  };
  const hoverOff = () => {
    hoverOnRef.current = false;
    pillRef.current?.classList.remove("pill-hot");
    const hp = hoverPillRef.current;
    if (hp) gsap.to(hp, {
      opacity: 0, scale: 0.92, duration: REDUCED() ? 0 : 0.2,
      ease: "power2.in", overwrite: "auto",
    });
  };
  // CONTACT ME magnet: subtle spring pull toward pointer (fine pointer only,
  // gated in the handler), snaps back on leave. React Bits Magnet pattern,
  // own implementation, no new dependency.
  const ctaMagnet = (e: React.PointerEvent<HTMLAnchorElement>) => {
    const el = ctaRef.current;
    if (!el || REDUCED() || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
    const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
    gsap.to(el, { x: dx * 10, y: dy * 7, duration: 0.4, ease: "power3.out", overwrite: "auto" });
  };
  const ctaRelease = () => {
    const el = ctaRef.current;
    if (el) gsap.to(el, {
      x: 0, y: 0, duration: REDUCED() ? 0 : 0.55, ease: "elastic.out(1, 0.45)",
      overwrite: "auto", clearProps: "transform",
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

  useEffect(() => { pillRef.current?.classList.remove("pill-hot"); movePill(active); }, [active]);
  useEffect(() => {
    const onResize = () => { hoverOff(); movePill(active); };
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

        /* Skills orbit scene (Sentryon Capabilities mechanics, personal
           adaptation): 8 Security Practice cards start in a ring around a
           personal FF badge, scrub-morph into a 3D vertical cycling stack
           (flat opaque centre card, edge-on neighbours, left 01/08 label
           zone kept clear, dot jumps + progress), then settle into the
           readable grid. One DOM set throughout; final % and bar fill are
           in the DOM by default, so crawlers/no-JS never read 0%.
           Transform/opacity only; only the active card is fully lit. */
        const stage = document.querySelector<HTMLElement>(".orbit-stage");
        if (stage) {
          stage.classList.add("orbit-live");
          const cards = gsap.utils.toArray<HTMLElement>(".orbit-card", stage);
          const badge = stage.querySelector(".orbit-badge");
          const ring = stage.querySelector(".orbit-ring");
          const label = stage.querySelector<HTMLElement>(".orbit-label");
          const countEl = stage.querySelector(".orbit-count");
          const nameEl = stage.querySelector(".orbit-name");
          const ui = stage.querySelector(".orbit-ui");
          const dots = gsap.utils.toArray<HTMLElement>(".orbit-dot", stage);
          const names = cards.map((c) => c.dataset.name || "");
          const dims = cards.map((c) => c.querySelector<HTMLElement>(".skill-dim"));
          const MORPH = 1.1, STEP = 0.62, SETTLE = 1.25, DWELL = 0.35;
          const TOTAL = MORPH + 7 * STEP + SETTLE + DWELL;
          // Neighbours dim via a black overlay INSIDE an opaque card, never
          // via card opacity: a translucent card lets its own text ghost
          // through the card beneath it during the morph/stack.
          const dimFor = (d: number) => {
            const ad = Math.abs(d);
            return ad === 0 ? 0 : ad === 1 ? 0.85 : 0.97;
          };

          mm.add(
            { desktop: "(min-width: 900px)", mobile: "(max-width: 899px)" },
            (mmCtx) => {
              const desktop = !!mmCtx.conditions?.desktop;
              const cardW = cards[0].offsetWidth;
              const cardH = cards[0].offsetHeight;
              const cx = desktop ? 65 : 0; // ring/stack centre, right of label zone
              // Stack/grid sit above stage centre (optical centre of the
              // pinned viewport); ring keeps its verified centred frame.
              const stackY = desktop ? -84 : -52;
              const gridY = desktop ? -56 : -36;
              const stackScale = desktop ? 1.12 : Math.min(1.55, 300 / cardW);
              const cols = desktop ? 4 : 2;
              const rows = Math.ceil(cards.length / cols);
              // Neighbour offset solved from card height so only a ~10px
              // edge-on sliver shows past the centre card at settled frames
              // (no neighbour text crossing the centre card's bounds).
              const halfCentre = (cardH / 2) * stackScale;
              const stackGap = 10 + halfCentre * (1 - 0.94 * Math.cos(52 * Math.PI / 180));

              const ringPos = (i: number) => {
                const a = (-90 + i * 45) * (Math.PI / 180);
                return {
                  x: cx + Math.cos(a) * 340,
                  y: Math.sin(a) * 240,
                  rotation: Math.sin(a) * 10,
                  rotationX: 0, scale: 0.78,
                };
              };
              const stackPos = (i: number, k: number) => {
                const d = i - k;
                const ad = Math.abs(d);
                const sgn = Math.sign(d);
                return {
                  x: cx,
                  y: stackY + sgn * (stackGap + Math.max(0, ad - 1) * 24),
                  rotation: 0,
                  rotationX: sgn * -(ad <= 1 ? 52 : 58),
                  scale: stackScale * (ad === 0 ? 1 : ad === 1 ? 0.94 : 0.88),
                };
              };
              const fanPos = (i: number) => ({
                ...stackPos(i, 0), rotation: Math.min(i, 3) * 2.5,
              });
              const gridScale = desktop ? 1 : 0.94;
              const gridPos = (i: number) => {
                const col = i % cols, row = Math.floor(i / cols);
                return {
                  x: (col - (cols - 1) / 2) * (cardW * gridScale + 14),
                  y: gridY + (row - (rows - 1) / 2) * (cardH * gridScale + (desktop ? 20 : 14)),
                  rotation: 0, rotationX: 0, scale: gridScale,
                };
              };
              const setZ = (k: number) =>
                cards.forEach((c, i) => { c.style.zIndex = String(30 - Math.abs(i - k)); });

              gsap.set(cards, { xPercent: -50, yPercent: -50, transformPerspective: 1100 });
              cards.forEach((c, i) => gsap.set(c, desktop ? ringPos(i) : fanPos(i)));
              dims.forEach((dm, i) => { if (dm) gsap.set(dm, { opacity: desktop ? 0 : dimFor(i) }); });
              setZ(0); // centre card on top from the first morph frame
              gsap.set([label, ui], { opacity: 0 });
              gsap.set([badge, ring], { opacity: 1, scale: 1 });

              // Label/dots/z-order sync to the timeline playhead (not raw
              // scroll progress), so scrub catch-up never leaves the label
              // naming a different card than the one centred, either way.
              let shown = -1;
              const syncLabel = (t: number) => {
                const k = Math.max(0, Math.min(7, Math.round((t - MORPH) / STEP)));
                if (k === shown) return;
                shown = k;
                if (countEl) countEl.textContent = `0${k + 1} / 08`;
                if (nameEl) nameEl.textContent = names[k];
                dots.forEach((d, di) => d.classList.toggle("active", di === k));
                setZ(k);
              };
              const tl = gsap.timeline({
                defaults: { ease: "power2.inOut" },
                onUpdate: () => syncLabel(tl.time()),
                scrollTrigger: {
                  trigger: stage,
                  start: "top 96px",
                  end: desktop ? "+=2700" : "+=2300",
                  pin: true, scrub: 0.8, anticipatePin: 1,
                },
              });
              syncLabel(0);
              // ring/fan -> stack: non-centre cards dim fast (first 45% of
              // the morph) while positions converge as an opaque deck;
              // badge + ring fully gone by mid-morph
              cards.forEach((c, i) =>
                tl.to(c, { ...stackPos(i, 0), duration: MORPH }, 0));
              // Decisive anti-pile staging: non-centre cards fade OUT in
              // the first 28% of the morph (while still near their ring
              // slots, before any overlap), stay invisible through the
              // convergence, and fade back in only in the last 22% as
              // near-black edge-on stack slivers behind the opaque centre
              // card. No scroll position shows two readable texts
              // overlapping; scrub reverse is symmetric.
              cards.forEach((c, i) => {
                if (i === 0) return;
                tl.to(c, { opacity: 0, duration: MORPH * 0.28, ease: "power1.out" }, 0)
                  .to(c, { opacity: 1, duration: MORPH * 0.22, ease: "power1.inOut" }, MORPH * 0.78);
              });
              dims.forEach((dm, i) => {
                if (dm) tl.to(dm, { opacity: dimFor(i), duration: MORPH * 0.45, ease: "power1.out" }, 0);
              });
              tl.to([badge, ring], { opacity: 0, scale: 0.92, duration: MORPH * 0.5, ease: "power1.out" }, 0)
                .to([label, ui], { opacity: 1, duration: 0.35, ease: "power1.out" }, MORPH * 0.55)
                .to(".orbit-progress-fill", { scaleX: 1, duration: TOTAL - DWELL, ease: "none" }, 0);
              // cycle the stack, one flat opaque centre card at a time
              for (let k = 1; k < 8; k++) {
                const at = MORPH + (k - 1) * STEP;
                cards.forEach((c, i) =>
                  tl.to(c, { ...stackPos(i, k), duration: STEP }, at));
                dims.forEach((dm, i) => {
                  if (dm) tl.to(dm, { opacity: dimFor(i - k), duration: STEP }, at);
                });
              }
              // settle into the readable grid: dims clear, badge/ring stay
              // gone (no ghost behind the grid), label/UI leave late enough
              // that 08/08 reads at full contrast while it is centred
              const settleAt = MORPH + 7 * STEP;
              tl.to([badge, ring], { opacity: 0, duration: 0.2, ease: "power1.out" }, settleAt)
                .to([label, ui], { opacity: 0, duration: 0.32, ease: "power1.out" }, settleAt + 0.42);
              dims.forEach((dm) => {
                if (dm) tl.to(dm, { opacity: 0, duration: SETTLE * 0.55, ease: "power1.out" }, settleAt + SETTLE * 0.4);
              });
              cards.forEach((c, i) =>
                tl.to(c, { ...gridPos(i), duration: SETTLE, ease: "power3.inOut" }, settleAt));
              tl.to({}, { duration: DWELL }); // dwell on the grid before release

              // dot jumps: scroll to that card's stack moment
              const st = tl.scrollTrigger!;
              const jump = (k: number) => {
                const p = (MORPH + k * STEP) / TOTAL;
                const y = st.start + p * (st.end - st.start);
                if (lenisRef.current) lenisRef.current.scrollTo(y, { duration: 1.1 });
                else window.scrollTo({ top: y, behavior: "smooth" });
              };
              const dotHandlers = dots.map((d, k) => {
                const fn = () => jump(k);
                d.addEventListener("click", fn);
                return [d, fn] as const;
              });
              return () => dotHandlers.forEach(([d, fn]) => d.removeEventListener("click", fn));
            },
          );

          // Building & AI: 3-card fan settling into its readable row.
          // Trigger window ends high (top 52%) with a dwell tail, so the
          // row is flat and readable well before Platforms enters.
          const fan = gsap.utils.toArray<HTMLElement>(".fan-card");
          if (fan.length === 3) {
            gsap.set(fan[1], { zIndex: 2 });
            gsap.timeline({
              scrollTrigger: {
                trigger: ".fan-grid", start: "top 96%", end: "top 40%", scrub: 0.8,
              },
            })
              .from(fan[0], { x: () => (window.innerWidth >= 700 ? 84 : 0), y: 30, rotation: -5, opacity: 0.5, duration: 1, ease: "power2.out" }, 0)
              .from(fan[1], { y: 46, scale: 0.95, opacity: 0.5, duration: 1, ease: "power2.out" }, 0)
              .from(fan[2], { x: () => (window.innerWidth >= 700 ? -84 : 0), y: 30, rotation: 5, opacity: 0.5, duration: 1, ease: "power2.out" }, 0)
              .to({}, { duration: 0.7 }); // longer flat dwell before Platforms
          }
        }

        // gentle parallax on flagged blocks
        document.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
          gsap.to(el, {
            y: Number(el.dataset.parallax || -30), ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.9 },
          });
        });
      } else {
        // Reduced motion: static readable grid. Skill % and bar fill are
        // final in the DOM already, nothing to set.
        gsap.set("[data-reveal]", { opacity: 1, y: 0 });
      }

      // hero has no nav item: clear the pill while it is in view.
      // Probe line sits in the upper third (32%) so the pill names the
      // section actually dominant in view, not the one just entering.
      ScrollTrigger.create({
        trigger: ".hero", start: "top 32%", end: "bottom 32%",
        onToggle: (self) => { if (self.isActive) setActive(""); },
      });
      // active nav section
      NAV.forEach(({ id }) => {
        ScrollTrigger.create({
          trigger: `#${id}`, start: "top 32%", end: "bottom 32%",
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
              <img className="brand-mark" src="/ff-logo.svg" alt="Fahim Faysal FF logo" />
              <span>0XARISER<small>FAHIM FAYSAL</small></span>
            </a>
            <nav className="nav-links" ref={linksRef} aria-label="Sections"
              onPointerLeave={hoverOff}>
              <span ref={pillRef} className="nav-pill" aria-hidden="true" style={{ opacity: 0 }} />
              <span ref={hoverPillRef} className="nav-hover-pill" aria-hidden="true" style={{ opacity: 0 }} />
              {NAV.map((n) => (
                <a key={n.id} data-id={n.id} href={`#${n.id}`}
                  className={active === n.id ? "active" : ""}
                  onPointerEnter={(e) => { if (e.pointerType === "mouse") hoverTo(n.id, e.currentTarget); }}
                  onFocus={(e) => hoverTo(n.id, e.currentTarget)}
                  onBlur={hoverOff}
                  onClick={(e) => { e.preventDefault(); goTo(n.id); }}>
                  <span className="nav-label">{n.label}</span>
                </a>
              ))}
            </nav>
            <a ref={ctaRef} className="btn btn-red nav-cta" href="#contact"
              onPointerMove={ctaMagnet} onPointerLeave={ctaRelease}
              onClick={(e) => { e.preventDefault(); goTo("contact"); }}>
              <span className="cta-shine" aria-hidden="true" />
              CONTACT ME <span className="cta-arrow"><ArrowUpRight size={14} /></span>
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
          <a href="https://github.com/Oxariser" target="_blank" rel="noreferrer">
            GITHUB<span>↗</span>
          </a>
          <a href="mailto:fahimfaysal127@gmail.com">
            EMAIL ME<span>↗</span>
          </a>
        </div>
      )}

      <main className="page" id="top">
        {/* HERO */}
        <section className="hero" style={{ paddingTop: 128 }}>
          <div className="wrap hero-grid">
            <div className="hero-copy-block">
              <p className="eyebrow"><Decrypted text="CYBERSECURITY · WEB DEVELOPMENT" /></p>
              <h1 aria-label="Fahim Faysal">
                <span className="line"><span>FAHIM</span></span>
                <span className="line"><span className="red">FAYSAL</span></span>
              </h1>
              <p className="hero-role">
                I test <b>security</b>. I build for the <b>web</b>.
                <span className="sep">/</span><Rotator />
              </p>
              <p className="hero-copy">
                I am Fahim Faysal, also known as 0xAriser. I train on TryHackMe and
                Hack The Box, test web applications with tools like Burp Suite, and
                build sites with React, TypeScript and Python. Along the way I also
                founded Sentryon, the cybersecurity company in my work below.
              </p>
              <div className="hero-actions">
                <a className="btn btn-red" href="#skills" onClick={(e) => { e.preventDefault(); goTo("skills"); }}>
                  SEE MY SKILLS <ArrowUpRight size={15} />
                </a>
                <a className="btn btn-ghost" href="#work" onClick={(e) => { e.preventDefault(); goTo("work"); }}>
                  SEE THE WORK
                </a>
              </div>
              <div className="hero-meta">
                <span>FOCUS <b>SECURITY + WEB DEV</b></span>
                <span>TRAINS ON <b>TRYHACKME · HTB</b></span>
                <span>BASE <b>BANGLADESH · REMOTE</b></span>
                <span>ALSO <b>FOUNDER, SENTRYON</b></span>
              </div>
            </div>
            <div className="portrait-frame">
              <img src="/fahim-portrait.svg" alt="Fahim Faysal" fetchPriority="high" />
              <div className="portrait-tag"><b>●</b> FAHIM FAYSAL — 0XARISER</div>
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
              <h2>Security first.<br /><span className="red">Builder</span> too.</h2>
              <div className="rule" />
            </div>
            <div className="about-grid">
              <div className="about-copy" data-reveal>
                <p>
                  I got into security by taking systems apart to see how they work.
                  TryHackMe rooms, Hack The Box machines, CTF challenges, then the same
                  habits on real web applications: scope it, test it, write down what
                  I find so it can actually be fixed.
                </p>
                <p>
                  The other half of my work is building. React, TypeScript and Tailwind
                  for the front end, Python for scripting and tooling, and a lot of
                  hands-on practice with Burp Suite and Wireshark in between. This
                  page is one of my builds. So is the platform behind Sentryon.
                </p>
                <p>
                  Sentryon is the cybersecurity company I founded along the way, and
                  it sits in my work below as one project among others. I also
                  contribute as an ambassador in the ResearchSec community and hold a
                  CSCI certification from a 2-month cybersecurity internship. No
                  shortcuts. Test it, break it, fix it, write it down plainly.
                </p>
                <dl className="fact-rows">
                  <div><dt>Focus</dt><dd>Cybersecurity · Web development</dd></div>
                  <div><dt>Trains on</dt><dd>TryHackMe · Hack The Box · CTF</dd></div>
                  <div><dt>Community</dt><dd>ResearchSec · Secure Byte Ambassador</dd></div>
                  <div><dt>Certifications</dt><dd>CSCI — 2-month cybersecurity internship · HackerRank Frontend Developer (React)</dd></div>
                  <div><dt>Also</dt><dd>Founder, <a href="https://www.sentryon.cv" target="_blank" rel="noreferrer">Sentryon ↗</a></dd></div>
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
            {/* Security practice: ring -> cycling stack -> grid orbit scene.
                Without JS / under reduced motion this is a plain readable
                grid; the scene chrome only appears when JS arms it. */}
            <div className="skill-group">
              <div className="skill-group-head" data-reveal>
                <h3>Security practice</h3>
                <span>8 SKILLS</span>
              </div>
              <div className="orbit-stage">
                <div className="orbit-ring" aria-hidden="true" />
                <div className="orbit-badge" aria-hidden="true">
                  <img className="orbit-badge-mark" src="/ff-logo.svg" alt="" />
                  <b>SKILLS</b>
                  <small>0XARISER · 08</small>
                </div>
                <div className="orbit-label" aria-hidden="true">
                  <span className="orbit-count">01 / 08</span>
                  <span className="orbit-name">Burp Suite</span>
                  <span className="orbit-label-sub">SECURITY PRACTICE</span>
                </div>
                {SKILLS.filter((s) => s.group === "Security practice").map((s) => (
                  <article key={s.name} className="skill-card orbit-card" data-name={s.name}>
                    <div className="skill-top">
                      <h3>{s.name}</h3>
                      <span className="skill-pct">{s.level}%</span>
                    </div>
                    <div className="skill-bar">
                      <div className="skill-fill" style={{ transform: `scaleX(${s.level / 100})` }} />
                    </div>
                    <p className="skill-note">{s.note}</p>
                    <span className="skill-dim" aria-hidden="true" />
                  </article>
                ))}
                <div className="orbit-ui">
                  <div className="orbit-dots">
                    {SKILLS.filter((s) => s.group === "Security practice").map((s, i) => (
                      <button key={s.name} type="button" className="orbit-dot"
                        aria-label={`Show ${s.name}, skill ${i + 1} of 8`} />
                    ))}
                  </div>
                  <div className="orbit-progress" aria-hidden="true">
                    <div className="orbit-progress-fill" />
                  </div>
                </div>
              </div>
            </div>

            {/* Building & AI: 3-card fan settling into its row */}
            <div className="skill-group">
              <div className="skill-group-head" data-reveal>
                <h3>Building &amp; AI</h3>
                <span>3 SKILLS</span>
              </div>
              <div className="skills-grid skills-grid-3 fan-grid">
                {SKILLS.filter((s) => s.group === "Building & AI").map((s) => (
                  <article key={s.name} className="skill-card fan-card">
                    <div className="skill-top">
                      <h3>{s.name}</h3>
                      <span className="skill-pct">{s.level}%</span>
                    </div>
                    <div className="skill-bar">
                      <div className="skill-fill" style={{ transform: `scaleX(${s.level / 100})` }} />
                    </div>
                    <p className="skill-note">{s.note}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* PLATFORMS */}
        <section id="platforms">
          <div className="wrap">
            <div className="sec-head" data-reveal>
              <p className="eyebrow">03 — Platforms &amp; credentials</p>
              <h2>Where I <span className="red">train and contribute</span></h2>
              <p>Hands-on practice is where my security skills come from. These are the
                platforms I train on, the communities I contribute to, and the
                certifications behind them.</p>
              <div className="rule" />
            </div>
            <div className="platforms">
              <article className="platform" data-reveal>
                <div className="logo-plate"><img className="logo-thm" src="/logos/tryhackme.png" alt="TryHackMe logo" loading="lazy" /></div>
                <h3>TryHackMe</h3>
                <p>Active learner with multiple rooms completed.</p>
                <TryHackMeProfileLink />
              </article>
              <article className="platform" data-reveal>
                <div className="logo-plate"><img className="logo-htb" src="/logos/hackthebox.png" alt="Hack The Box logo" loading="lazy" /></div>
                <h3>Hack The Box</h3>
                <p>Practicing penetration testing skills against real machines.</p>
              </article>
              <article className="platform" data-reveal>
                <div className="logo-plate"><img className="logo-rs" src="/logos/researchsec.png" alt="ResearchSec logo" loading="lazy" /></div>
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
                <BadgeCheck size={22} />
                <div>
                  <h3>HackerRank — Frontend Developer (React)</h3>
                  <p>Passed HackerRank's Frontend Developer (React) certification test; the certificate shows on my HackerRank profile as a verified skill.</p>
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

            <div className="achievements">
              <div className="sec-head" data-reveal style={{ marginBottom: 28 }}>
                <p className="eyebrow">Achievements</p>
                <h2 style={{ fontSize: "clamp(28px,4.5vw,42px)" }}>TryHackMe <span className="red">achievements</span></h2>
              </div>
              <div className="achievement-row">
                <article className="achievement" data-reveal>
                  <div className="achievement-head">
                    <Trophy size={22} />
                    <span>TryHackMe ranking</span>
                  </div>
                  <p className="achievement-big">
                    Top <span className="red">{TRYHACKME_ACHIEVEMENT.topPercent}%</span>
                  </p>
                  <p className="achievement-note">
                    Ranked in the top {TRYHACKME_ACHIEVEMENT.topPercent}% of TryHackMe
                    learners — [{TRYHACKME_ACHIEVEMENT.rankTitle}],{" "}
                    {TRYHACKME_ACHIEVEMENT.level}, capability score{" "}
                    {TRYHACKME_ACHIEVEMENT.capabilityScore}, highest streak{" "}
                    {TRYHACKME_ACHIEVEMENT.highestStreak}.
                  </p>
                  <p className="achievement-meta">
                    As of {TRYHACKME_ACHIEVEMENT.asOf} · badge refreshes in your browser
                  </p>
                  <TryHackMeBadge />
                  <TryHackMeProfileLink />
                </article>
                <article className="achievement achievement-silver" data-reveal>
                  <div className="achievement-head">
                    <Medal size={22} />
                    <span>TryHackMe league</span>
                  </div>
                  <p className="achievement-big"><span className="silver">Silver League</span> — currently 1st</p>
                  <p className="achievement-note">
                    Leading the current Silver League with {TRYHACKME_ACHIEVEMENT.leaguePoints}{" "}
                    points, in the promotion zone when checked on {TRYHACKME_ACHIEVEMENT.asOf}.
                  </p>
                  <p className="achievement-meta">{TRYHACKME_ACHIEVEMENT.advent}</p>
                </article>
              </div>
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

        {/* WORK */}
        <section id="work">
          <div className="wrap">
            <div className="sec-head" data-reveal>
              <p className="eyebrow">04 — Work</p>
              <h2>Selected work<br />&amp; <span className="red">projects</span></h2>
              <div className="rule" />
            </div>

            <div className="projects-grid">
              <article className="project-card sentryon-card" data-reveal>
                <div className="project-head">
                  <img className="sentryon-shield" src="/sentryon-shield.svg" alt="Sentryon shield logo" loading="lazy" />
                  <span className="tag">Founder &amp; builder</span>
                </div>
                <h3>Sentryon</h3>
                <p>
                  The cybersecurity company I founded. I built its platform and site and
                  lead its security work, from offensive testing to detection and
                  response. It is my biggest build so far, and one part of the work on
                  this page.
                </p>
                <div className="chips"><span>Cybersecurity</span><span>Web platform</span><span>Founder</span></div>
                <div className="project-links">
                  <a href="https://www.sentryon.cv" target="_blank" rel="noreferrer">
                    WWW.SENTRYON.CV <ArrowUpRight size={13} />
                  </a>
                  <a href="https://www.sentryon.cv/founder" target="_blank" rel="noreferrer">
                    FOUNDER PAGE <ArrowUpRight size={13} />
                  </a>
                </div>
              </article>
              <article className="project-card" data-reveal>
                <span className="tag">Live</span>
                <h3>This portfolio</h3>
                <p>
                  Designed and built by me: React, TypeScript, GSAP scroll animation and a
                  HUD interface in black and red. The page you are scrolling is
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

        {/* CONTACT */}
        <section id="contact">
          <div className="wrap">
            <div className="sec-head" data-reveal>
              <p className="eyebrow">05 — Contact</p>
              <h2>Let&apos;s <span className="red">talk</span></h2>
              <p>Security work, a web build, collaboration, or a straight question.
                Write to me directly. I read everything myself.</p>
              <div className="rule" />
            </div>
            <div className="contact-grid">
              <div data-reveal>
                <div className="contact-links">
                  <a className="contact-link" href="mailto:fahimfaysal127@gmail.com">
                    <Mail size={20} />
                    <span><small>Personal email</small><b>fahimfaysal127@gmail.com</b></span>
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
                  <a className="contact-link" href="mailto:sentryonltd@outlook.com">
                    <Mail size={20} />
                    <span><small>Sentryon email</small><b>sentryonltd@outlook.com</b></span>
                  </a>
                  <a className="contact-link" href="https://www.sentryon.cv" target="_blank" rel="noreferrer">
                    <ShieldCheck size={20} />
                    <span><small>Company I founded</small><b>www.sentryon.cv</b></span>
                  </a>
                </div>
                <div className="status-box">
                  STATUS — <b>CYBERSECURITY · WEB DEVELOPMENT</b><br />
                  FOUNDER, SENTRYON · AVAILABLE FOR REMOTE OPPORTUNITIES<br />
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
            <img className="brand-mark" src="/ff-logo.svg" alt="Fahim Faysal FF logo" />
            <span>FAHIM FAYSAL — 0XARISER</span>
          </div>
          <small>
            <a href="https://github.com/Oxariser" target="_blank" rel="noreferrer">GITHUB</a>
            {"  ·  "}
            <a href="mailto:fahimfaysal127@gmail.com">FAHIMFAYSAL127@GMAIL.COM</a>
            {"  ·  "}
            <a href="https://www.sentryon.cv" target="_blank" rel="noreferrer">SENTRYON.CV</a>
          </small>
        </div>
      </footer>
    </div>
  );
}
