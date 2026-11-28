"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const COLS = [{ n: "Blue", c: "#4285f4" }, { n: "Red", c: "#ea4335" }, { n: "Yellow", c: "#fbbc04" }, { n: "Green", c: "#34a853" }];
type Mode = "idle" | "play" | "pause" | "over";
type P = { x: number; y: number; r: number; v: number; c: number };
type B = { x: number; y: number; s: number; v: number; ph: number };
type Pt = { x: number; y: number; vx: number; vy: number; l: number; c: string };
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));


// Floating 404 balloons in the side margins. Pop one and it bursts into Google-colour confetti, then floats back later.
const BAL: [boolean, number, number][] = [[true, 1.2, 18], [true, 3, 46], [true, 1.4, 74], [false, 1.6, 26], [false, 3, 56], [false, 1.4, 82]];
const GC = ["red", "blue", "yellow", "green"];
function Balloons({ onPop }: { onPop: () => void }) {
  const [st, setSt] = useState<number[]>(BAL.map(() => 0));
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const bump = (i: number) => setSt((v) => v.map((x, k) => (k === i ? x + 1 : x)));
  const pop = (i: number) => { if (st[i] % 2) return; bump(i); onPop(); setTimeout(() => bump(i), 6000); };
  if (!ready) return null;
  return createPortal(
    <div aria-hidden="true" className="hidden xl:block">
      {BAL.map(([left, x, y], i) => (
        <div key={`${i}-${Math.floor(st[i] / 2)}`} className={`bwrap ${st[i] % 2 ? "gone" : ""}`}
          style={{ [left ? "left" : "right"]: `${x}vw`, top: `${y}vh`, "--bc": `var(--g-${GC[i % 4]})`, "--bd": `${3 + (i % 4) * 0.7}s`, animationDelay: `${i * 0.07}s` } as React.CSSProperties}>
          <div className="balloon" onClick={() => pop(i)}>404</div>
          {Array.from({ length: 8 }, (_, k) => (
            <i key={k} className="cf" style={{ "--cx": `${Math.cos((k * Math.PI) / 4) * 64}px`, "--cy": `${Math.sin((k * Math.PI) / 4) * 64}px`, background: `var(--g-${GC[(k + 1) % 4]})` } as React.CSSProperties} />
          ))}
        </div>
      ))}
    </div>,
    document.body,
  );
}

export default function LostGame() {
  const cv = useRef<HTMLCanvasElement>(null);
  const eng = useRef<{ start(): void; reset(): void } | null>(null);
  const [mode, setMode] = useState<Mode>("idle");
  useEffect(() => { document.title = "404 · Page not found (fallback page) · GDG on Campus RVCE"; }, []);
  const [popped, setPopped] = useState(0);
  const [score, setScore] = useState(0), [best, setBest] = useState(0), [lives, setLives] = useState(3), [bonus, setBonus] = useState(0);

  useEffect(() => {
    const canvas = cv.current!, ctx = canvas.getContext("2d")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 520, H = 450, raf = 0, last = 0, m: Mode = "idle", bestV = 0;
    const g = { x: 260, tx: 260, pw: 150, run: false, t: 0, sp: 0, score: 0, lives: 3, bonus: 0, catches: 0, shake: 0, pk: [] as P[], bl: [] as B[], pt: [] as Pt[] };
    const keys = new Set<string>();
    try { bestV = +(localStorage.getItem("gdg-lost-best") || 0); } catch {}
    setBest(bestV);
    const setM = (x: Mode) => { m = x; setMode(x); };

    const rr = (x: number, y: number, w: number, h: number, r: number, f: string, s?: string) => {
      ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = f; ctx.fill(); if (s) { ctx.strokeStyle = s; ctx.lineWidth = 2; ctx.stroke(); }
    };
    const draw = () => {
      ctx.clearRect(0, 0, W, H); ctx.save();
      if (g.shake > 0) ctx.translate((Math.random() - 0.5) * g.shake * 8, (Math.random() - 0.5) * g.shake * 8);
      const py = H - 34, pill = g.pw / 4;
      COLS.forEach((c, i) => rr(g.x - g.pw / 2 + i * pill + 1, py, pill - 2, 14, 7, c.c, i === g.bonus ? "#fff" : undefined));
      for (const p of g.pk) { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fillStyle = COLS[p.c].c; ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 2; ctx.stroke(); }
      for (const b of g.bl) {
        const j = Math.sin(g.t * 30 + b.ph) * 1.5;
        rr(b.x - b.s / 2 + j, b.y - b.s / 2, b.s, b.s, 6, "#2a2d33", "#ea4335");
        ctx.fillStyle = "#f4f6f8"; ctx.font = `700 ${b.s * 0.36}px "JetBrains Mono",monospace`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("404", b.x + j, b.y);
      }
      for (const q of g.pt) { ctx.globalAlpha = clamp(q.l * 2, 0, 1); ctx.fillStyle = q.c; ctx.fillRect(q.x - 2, q.y - 2, 4, 4); }
      ctx.globalAlpha = 1; ctx.restore();
    };
    const burst = (x: number, y: number, c: string, n: number) => {
      for (let i = 0; i < n && g.pt.length < 30; i++) g.pt.push({ x, y, vx: (Math.random() - 0.5) * 260, vy: -Math.random() * 260, l: 0.5, c });
    };
    const over = () => {
      g.run = false;
      if (g.score > bestV) { bestV = g.score; setBest(bestV); try { localStorage.setItem("gdg-lost-best", String(bestV)); } catch {} }
      setM("over");
    };
    const step = (dt: number) => {
      g.t += dt;
      const dir = (keys.has("l") ? -1 : 0) + (keys.has("r") ? 1 : 0);
      if (dir) g.tx += dir * W * 1.1 * dt;
      g.tx = clamp(g.tx, g.pw / 2, W - g.pw / 2); g.x += (g.tx - g.x) * Math.min(1, dt * 18);
      g.sp -= dt;
      if (g.sp <= 0) {
        g.sp = Math.max(0.3, 0.95 - g.score * 0.012);
        const v = H * (0.36 + Math.min(0.5, g.score * 0.009)) * (0.85 + Math.random() * 0.3), x = 24 + Math.random() * (W - 48);
        if (Math.random() < 0.2 + Math.min(0.14, g.score * 0.003)) g.bl.push({ x, y: -20, s: Math.max(28, Math.min(W, H) * 0.08), v: v * 0.9, ph: Math.random() * 6 });
        else g.pk.push({ x, y: -12, r: Math.max(9, Math.min(W, H) * 0.03), v, c: Math.floor(Math.random() * 4) });
      }
      const py = H - 34;
      for (const p of g.pk) {
        p.y += p.v * dt;
        if (p.y + p.r >= py && p.y - p.r <= py + 14 && Math.abs(p.x - g.x) < g.pw / 2 + p.r) {
          p.y = 1e9; g.score += p.c === g.bonus ? 2 : 1; g.catches++; setScore(g.score); burst(p.x, py, COLS[p.c].c, 4);
          if (g.catches % 6 === 0) { g.bonus = (g.bonus + 1 + Math.floor(Math.random() * 3)) % 4; setBonus(g.bonus); }
        }
      }
      for (const b of g.bl) {
        b.y += b.v * dt;
        if (b.y + b.s / 2 >= py && b.y - b.s / 2 <= py + 14 && Math.abs(b.x - g.x) < g.pw / 2 + b.s / 2) {
          b.y = 1e9; g.lives--; setLives(g.lives); g.shake = reduce ? 0 : 1; burst(g.x, py, "#ea4335", 8); if (g.lives <= 0) over();
        }
      }
      g.pk = g.pk.filter((p) => p.y < H + 20); g.bl = g.bl.filter((b) => b.y < H + 40);
    };
    const frame = (ts: number) => {
      const dt = Math.min(0.04, (ts - last) / 1000 || 0); last = ts;
      if (g.run) step(dt);
      for (const q of g.pt) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 700 * dt; q.l -= dt * 1.6; }
      g.pt = g.pt.filter((q) => q.l > 0); g.shake = Math.max(0, g.shake - dt * 3);
      draw();
      raf = g.run || g.pt.length || g.shake > 0 ? requestAnimationFrame(frame) : 0;
    };
    const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    const fresh = () => {
      Object.assign(g, { run: false, t: 0, sp: 0.4, score: 0, lives: 3, bonus: 0, catches: 0, shake: 0, pk: [], bl: [], pt: [] });
      setScore(0); setLives(3); setBonus(0); draw();
    };
    const start = () => { if (m === "idle" || m === "over") fresh(); setM("play"); g.run = true; kick(); };
    const pause = () => { if (m === "play") { g.run = false; setM("pause"); } };
    eng.current = { start, reset: () => { fresh(); setM("idle"); } };

    const resize = () => {
      const r = canvas.parentElement!.getBoundingClientRect(), d = Math.min(1.5, devicePixelRatio || 1);
      W = r.width; H = r.height; canvas.width = W * d; canvas.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      g.pw = Math.min(230, Math.max(120, W * 0.26)); g.x = g.tx = clamp(g.x || W / 2, g.pw / 2, W - g.pw / 2); draw();
    };
    const ro = new ResizeObserver(resize); ro.observe(canvas.parentElement!); resize();
    const move = (e: PointerEvent) => { g.tx = e.clientX - canvas.getBoundingClientRect().left; if (!g.run) { g.x = clamp(g.tx, g.pw / 2, W - g.pw / 2); draw(); } };
    const dn = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === "arrowleft" || k === "a") { keys.add("l"); if (m === "play") e.preventDefault(); }
      else if (k === "arrowright" || k === "d") { keys.add("r"); if (m === "play") e.preventDefault(); }
      else if (k === "escape" || k === "p") pause();
      else if (e.key === " " && (e.target === document.body || e.target === canvas)) { e.preventDefault(); if (m === "play") pause(); else start(); }
    };
    const up = (e: KeyboardEvent) => { const k = e.key.toLowerCase(); if (k === "arrowleft" || k === "a") keys.delete("l"); if (k === "arrowright" || k === "d") keys.delete("r"); };
    const hide = () => pause();
    canvas.addEventListener("pointermove", move);
    addEventListener("keydown", dn); addEventListener("keyup", up); addEventListener("blur", hide); document.addEventListener("visibilitychange", hide);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); canvas.removeEventListener("pointermove", move);
      removeEventListener("keydown", dn); removeEventListener("keyup", up); removeEventListener("blur", hide); document.removeEventListener("visibilitychange", hide);
    };
  }, []);

  const pill = "rounded-full border border-[#3b4048] bg-[#1f242b] px-3 py-1 text-sm font-bold text-[#f4f6f8]";
  const word = "404 · PAGE NOT FOUND · FALLBACK PAGE · ";
  return (
    <section className="relative space-y-6 xl:px-8">
      <Balloons onPop={() => setPopped((n) => n + 1)} />

      <div aria-hidden="true" className="tape overflow-hidden rounded-xl border-[3px] border-line shadow-[5px_5px_0_var(--line)]">
        <div className="stripe" />
        <p className="whitespace-nowrap bg-gyellow py-1.5 font-mono text-sm font-bold tracking-widest text-on-accent">{word.repeat(9)}</p>
        <div className="stripe" />
      </div>

      <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-x-10">
        <div className="text-center lg:col-span-5 lg:text-left">
          <p className="chip gap-2 bg-bg"><span aria-hidden className="h-2.5 w-2.5 rounded-full bg-gred" />Error 404 · This is a fallback page</p>
          <p aria-hidden="true" className="mt-3 font-mono font-extrabold leading-none text-[clamp(5.5rem,16vw,11rem)] [text-shadow:6px_6px_0_var(--line)]">
            <span className="text-gblue">4</span><span className="text-gred">0</span><span className="text-ggreen">4</span>
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold leading-tight sm:text-5xl"><span className="sr-only">Error 404: </span>This page does not exist.</h1>
          <div className="mt-6 flex flex-wrap justify-center gap-3 lg:justify-start">
            <Link href="/" className="btn bg-gblue">Return home</Link>
            <Link href="/events" className="btn bg-bg text-ink">Events</Link>
            <Link href="/team" className="btn bg-bg text-ink">Team</Link>
          </div>
          <p className="mt-4 hidden text-sm text-muted xl:block">Pop the floating 404 balloons in the margins while you decide: <b>{popped}</b> popped.</p>
        </div>

        <div className="rounded-3xl border-[3px] border-line bg-[#0e1013] p-3 text-left text-[#f4f6f8] shadow-[8px_8px_0_var(--line)] sm:p-4 lg:col-span-7">
          <p className="font-mono text-xs font-bold uppercase tracking-wide text-[#b9c0ca]">Optional mini-game · while you are here</p>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              <span className={pill}>Indexed: {score}</span>
              <span className={pill}>Best: {best}</span>
              <span className={pill} aria-label={`Lives left: ${lives}`}>{"●".repeat(lives)}<span className="text-[#3b4048]">{"●".repeat(3 - lives)}</span></span>
              <span className={`${pill} flex items-center gap-2`} style={{ borderColor: COLS[bonus].c }}>
                <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: COLS[bonus].c }} />Bonus: {COLS[bonus].n} (+2)
              </span>
            </div>
            <button type="button" className="chip min-h-9 px-3 text-sm" onClick={() => eng.current?.reset()}>Reset game</button>
          </div>
          <div className="relative mt-3 h-[clamp(260px,calc(100dvh-26rem),420px)] overflow-hidden rounded-2xl border border-[#3b4048] lg:h-[clamp(280px,calc(100dvh-24rem),520px)]">
            <canvas ref={cv} aria-label="Mini-game. Catch the coloured packets with the four-colour bar and dodge the 404 blocks. Use the arrow keys or drag." className="absolute inset-0 block h-full w-full touch-none"
              style={{ background: "#15171a radial-gradient(rgba(255,255,255,.09) 1px, transparent 1px) 0 0 / 28px 28px" }} />
            {mode !== "play" && (
              <div className="absolute inset-0 grid place-items-center bg-[#0e1013]/75 p-4 text-center">
                <div>
                  <p className="text-2xl font-bold">{mode === "idle" ? "Help us organise the chaos" : mode === "pause" ? "Paused" : "Route re-indexed!"}</p>
                  <p className="mt-1 text-sm text-[#b9c0ca]">{mode === "over" ? `You indexed ${score} packet${score === 1 ? "" : "s"}${score && score >= best ? ". New best!" : "."}` : "Catch the colour packets. Dodge the 404 blocks."}</p>
                  <button type="button" className="btn mt-4 bg-gyellow" onClick={() => eng.current?.start()}>{mode === "idle" ? "Start" : mode === "pause" ? "Resume" : "Play again"}</button>
                </div>
              </div>
            )}
          </div>
          <p className="mt-2 text-center font-mono text-xs text-[#b9c0ca]">← → or drag to move · Space or P to start and pause · +1 per packet, +2 for the bonus colour</p>
          <p className="sr-only" aria-live="assertive">{mode === "over" ? `Game over. You indexed ${score} packets.` : ""}</p>
        </div>
      </div>
    </section>
  );
}
