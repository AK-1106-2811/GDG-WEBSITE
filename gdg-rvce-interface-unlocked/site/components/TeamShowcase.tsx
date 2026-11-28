"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { team, type Member } from "@/data/team";
import { verticals } from "@/data/verticals";
import { accents, fill, type Accent } from "@/lib/format";

const STEP = 24;
const filters = [{ id: "all", label: "All" }, { id: "core", label: "Core team" }, ...verticals.map((v) => ({ id: v.id, label: v.short }))];
const initials = (n: string) => n.split(" ").map((w) => w[0]).join("");
const look = (m: Member): { accent: Accent; badge: string } => {
  const v = verticals.find((x) => x.id === m.leads[0]);
  return { accent: v ? v.accent : accents[team.indexOf(m) % 4], badge: v ? `${v.short} lead` : m.role };
};
const arrow = "absolute top-1/2 z-10 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border-2 border-[#f4f6f8] bg-[#0e1013] text-xl text-[#f4f6f8] hover:bg-[#1f242b] disabled:opacity-30";

export default function TeamShowcase() {
  const [f, setF] = useState("all");
  const [pos, setPos] = useState(0);
  const [drag, setDrag] = useState(false);
  const [auto, setAuto] = useState(false);
  const [reduce, setReduce] = useState(false);
  const paused = useRef(false);
  const st = useRef<{ x: number; p: number; moved: boolean } | null>(null);
  const dragged = useRef(false);
  const raf = useRef(0), nextPos = useRef(0);
  const detail = useRef<HTMLElement>(null);

  const list = useMemo(() => team.filter((m) => f === "all" || (f === "core" ? m.core : m.leads.includes(f))), [f]);
  const n = list.length;
  const active = ((Math.round(pos) % n) + n) % n;
  const cur = list[active];
  const { accent } = look(cur);
  // The carousel is a loop: after the last member comes the first again. go() takes the shortest way round.
  const go = (idx: number) => setPos((p) => { const c = Math.round(p); let d = idx - (((c % n) + n) % n); if (d > n / 2) d -= n; if (d < -n / 2) d += n; return c + d; });
  const step = (k: number) => setPos((p) => Math.round(p) + k);

  useEffect(() => { setReduce(matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);
  useEffect(() => {
    if (!auto || reduce) return;
    const t = setInterval(() => { if (!paused.current) setPos((p) => Math.round(p) + 1); }, 2800);
    return () => clearInterval(t);
  }, [auto, reduce, n]);

  // Clicking a card centres it and glides down to that person's intro just below the carousel.
  const openIntro = () => {
    detail.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    setTimeout(() => detail.current?.focus({ preventScroll: true }), reduce ? 0 : 600);
  };
  const end = () => { if (st.current?.moved) { cancelAnimationFrame(raf.current); raf.current = 0; setPos(Math.round(nextPos.current)); } st.current = null; setDrag(false); };

  return (
    <>
      <section aria-labelledby="crew" className="relative -mx-4 mt-12 bg-[#0e1013] px-4 pb-12 pt-10 text-[#f4f6f8] sm:mx-0 sm:rounded-2xl sm:border-[3px] sm:border-line sm:px-8">
        <p className="font-mono text-xs uppercase tracking-widest text-[#b9c0ca]"><span className="text-ggreen">●</span> GDG RVCE · Team showcase</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
          <h2 id="crew" className="font-display text-3xl font-bold sm:text-4xl">The crew</h2>
          <p role="status" className="rounded-full border-2 border-[#f4f6f8] px-3 py-1 font-mono text-xs">Member {active + 1} of {n} · drag, swipe or use ← →, click a card for the intro</p>
        </div>

        <div role="group" aria-roledescription="carousel" aria-label="Team members" tabIndex={0} className="mt-4"
          onKeyDown={(e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); if (e.key === "Home") go(0); if (e.key === "End") go(n - 1); }}
          onPointerEnter={() => (paused.current = true)} onPointerLeave={() => (paused.current = false)}>
          <div className="relative overflow-hidden rounded-2xl">
            <button type="button" className={`${arrow} left-1 sm:left-3`} onClick={() => step(-1)} aria-label="Previous member">‹</button>
            <button type="button" className={`${arrow} right-1 sm:right-3`} onClick={() => step(1)} aria-label="Next member">›</button>
            <div className={`arc ${drag ? "drag" : ""}`}
              onPointerDown={(e) => { st.current = { x: e.clientX, p: pos, moved: false }; dragged.current = false; }}
              onPointerMove={(e) => {
                const s = st.current; if (!s) return;
                const dx = e.clientX - s.x;
                if (!s.moved && Math.abs(dx) > 6) { s.moved = true; dragged.current = true; setDrag(true); e.currentTarget.setPointerCapture(e.pointerId); }
                if (s.moved) { nextPos.current = s.p - dx / 230; if (!raf.current) raf.current = requestAnimationFrame(() => { raf.current = 0; setPos(nextPos.current); }); }
              }}
              onPointerUp={end} onPointerCancel={end}>
              <div className="arc-track">
                {list.map((m, i) => {
                  const raw = i - pos + n / 2, lap = Math.floor(raw / n), off = raw - lap * n - n / 2, a = off * STEP, vis = Math.abs(off) <= 3.3, on = i === active, { accent: c, badge } = look(m);
                if (Math.abs(off) > 4.6) return null; // far-side cards are not drawn at all
                  return (
                    <button key={`${m.name}-${lap}`} type="button" tabIndex={on ? 0 : -1} aria-label={`${m.name}, ${m.role}`} aria-current={on} aria-hidden={!vis}
                      onClick={() => { if (!dragged.current) { go(i); openIntro(); } }} className="arc-card"
                      style={{ transform: `rotateY(${a}deg) translateZ(var(--r))`, opacity: vis ? Math.max(0.45, 1 - Math.abs(a) / 100) : 0, pointerEvents: vis ? "auto" : "none",
                        boxShadow: on ? `0 0 0 3px var(--g-${c}), 0 0 40px color-mix(in srgb, var(--g-${c}) 55%, transparent), 0 24px 44px rgba(0,0,0,.6)` : undefined }}>
                      <span className={`${fill[c]} absolute inset-0 grid place-items-center text-on-accent`}><span aria-hidden className="font-mono text-7xl font-bold">{initials(m.name)}</span></span>
                      {m.photo && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={m.photo} alt="" decoding="async" draggable={false} className="absolute inset-0 h-full w-full object-cover" />
                      )}
                      <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/75 to-transparent" />
                      <span className="absolute inset-x-3 bottom-3 rounded-xl border border-white/25 bg-black/65 p-3">
                        <span className="inline-block rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase" style={{ borderColor: `var(--g-${c})`, color: `var(--g-${c})` }}>{badge}</span>
                        <span className="mt-1.5 block text-lg font-bold leading-tight text-white">{m.name}</span>
                        <span className="block font-mono text-xs text-[#b9c0ca]">{m.branch}</span>
                        {on && <span className="mt-1.5 block font-mono text-[10px] font-bold text-[#fbbc04]">Click for intro ↓</span>}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="mx-auto mt-4 max-w-md">
            <input type="range" min={0} max={Math.max(0, n - 1)} value={active} onChange={(e) => go(+e.target.value)} aria-label="Browse team members" className="w-full accent-[#fbbc04]" />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div role="group" aria-label="Filter by group" className="-mx-1 flex max-w-full gap-2 overflow-x-auto px-1 pb-2">
            {filters.map((x) => (
              <button key={x.id} type="button" className="chip shrink-0 normal-case" aria-pressed={f === x.id} onClick={() => { setF(x.id); setPos(0); }}>{x.label}</button>
            ))}
          </div>
          <button type="button" className="chip text-sm normal-case" aria-pressed={auto} disabled={reduce} title={reduce ? "Off because reduced motion is on" : undefined} onClick={() => setAuto(!auto)}>
            {auto ? "Pause auto-orbit" : "Auto-orbit"}
          </button>
        </div>
        <p className="absolute bottom-3 right-4 max-w-[70%] text-right font-mono text-[11px] text-[#8b93a0]">Images and names are for representation only.</p>
      </section>

      <section key={cur.name} ref={detail} id="member-detail" tabIndex={-1} aria-label={`About ${cur.name}`} aria-live="polite" className="nb fade mt-8 scroll-mt-24 p-5 outline-none focus-visible:outline-4 focus-visible:outline-ink sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b-[3px] border-dashed border-line pb-5">
          <div className="flex items-center gap-4">
            <span aria-hidden className={`${fill[accent]} relative grid h-20 w-20 place-items-center overflow-hidden rounded-xl border-[3px] border-line font-mono text-2xl font-bold text-on-accent`}>
              {initials(cur.name)}
              {cur.photo && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={cur.photo} alt="" className="absolute inset-0 h-full w-full object-cover" />
              )}
            </span>
            <div>
              <h3 className="font-display text-2xl font-bold sm:text-3xl">{cur.name}</h3>
              <p className="mt-1 flex flex-wrap items-center gap-2">
                <span className={`${fill[accent]} border-2 border-line px-2 font-mono text-xs font-bold uppercase text-on-accent`}>{cur.role}</span>
                <span className="border-2 border-line px-2 font-mono text-xs">{cur.branch}</span>
              </p>
            </div>
          </div>
          <ul className="flex flex-wrap gap-2">
            <li><Link href={cur.bio} aria-label={`Read ${cur.name}’s bio`} className="btn min-h-10 bg-gblue px-3 text-sm">Bio</Link></li>
            <li><Link href={cur.linkedin} aria-label={`${cur.name} on LinkedIn`} className="btn min-h-10 bg-gred px-3 text-sm">LinkedIn</Link></li>
            <li><Link href={cur.github} aria-label={`${cur.name} on GitHub`} className="btn min-h-10 bg-ggreen px-3 text-sm">GitHub</Link></li>
          </ul>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {[["Focus & vibe", "yellow"], ["Currently building", "blue"], ["Core skills", "green"]].map(([t, c]) => (
            <div key={t} className="border-[3px] border-line bg-bg p-4" style={{ borderLeftWidth: 10, borderLeftColor: `var(--g-${c})` }}>
              <h4 className="font-mono text-xs font-bold uppercase tracking-wide text-muted">{t}</h4>
              {t === "Focus & vibe" && <p className="mt-2 text-lg font-medium leading-snug">“{cur.quote}”</p>}
              {t === "Currently building" && <p className="mt-2 text-lg leading-snug">{cur.building}</p>}
              {t === "Core skills" && <ul className="mt-2 flex flex-wrap gap-2">{cur.skills.map((s) => <li key={s} className="border-2 border-line px-2 py-0.5 font-mono text-sm">{s}</li>)}</ul>}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
