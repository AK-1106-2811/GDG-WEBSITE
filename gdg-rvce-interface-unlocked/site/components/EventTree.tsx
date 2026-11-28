"use client";
import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import type { EventItem } from "@/data/events";
import { accents } from "@/lib/format";
import EventCard from "./EventCard";

// The four tips of the logo's < and > brackets (fractions of the cropped logo image) and the Google colour of each tip.
// Order matches card i % 4: top-left, top-right, bottom-left, bottom-right.
const TIPS = [
  { fx: 0.3435, fy: 0.218, c: "red", top: true, left: true }, { fx: 0.6565, fy: 0.218, c: "green", top: true, left: false },
  { fx: 0.3435, fy: 0.782, c: "blue", top: false, left: true }, { fx: 0.6565, fy: 0.782, c: "yellow", top: false, left: false },
];
const R = 34;
type Branch = { d: string; full: string; c: string; i: number; ex: number; ey: number };
type Geo = { w: number; h: number; trunks: { d: string; c: string; g: number }[]; br: Branch[]; tips: { x: number; y: number; c: string }[] };

export default function EventTree({ list }: { list: EventItem[] }) {
  const wrap = useRef<HTMLDivElement>(null), logo = useRef<HTMLImageElement>(null), cards = useRef<(HTMLDivElement | null)[]>([]);
  const [geo, setGeo] = useState<Geo>({ w: 0, h: 0, trunks: [], br: [], tips: [] });
  const [hot, setHot] = useState<number | null>(null);
  const [reduce, setReduce] = useState(false);
  useEffect(() => setReduce(matchMedia("(prefers-reduced-motion: reduce)").matches), []);
  const groups = TIPS.map((_, g) => list.map((_, i) => i).filter((i) => i % 4 === g));

  const compute = useCallback(() => {
    const w = wrap.current, im = logo.current;
    if (!w || !im || !w.offsetWidth) return;
    const wr = w.getBoundingClientRect(), ir = im.getBoundingClientRect();
    const trunks: Geo["trunks"] = [], br: Branch[] = [], tips: Geo["tips"] = [];
    TIPS.forEach((t, g) => {
      const tx = ir.left - wr.left + ir.width * t.fx, ty = ir.top - wr.top + ir.height * t.fy, dir = t.left ? -1 : 1, col = `var(--g-${t.c})`;
      let far = ty;
      list.forEach((_, i) => {
        if (i % 4 !== g) return;
        const el = cards.current[i]; if (!el) return;
        const r = el.getBoundingClientRect(), cy = r.top - wr.top + 48, ex = (t.left ? r.right : r.left) - wr.left, sy = t.top ? cy + R : cy - R;
        const elbow = `Q ${tx} ${cy} ${tx + dir * R} ${cy} L ${ex} ${cy}`;
        br.push({ d: `M ${tx} ${sy} ${elbow}`, full: `M ${tx} ${ty} L ${tx} ${sy} ${elbow}`, c: col, i, ex, ey: cy });
        far = t.top ? Math.min(far, sy) : Math.max(far, sy);
      });
      if (groups[g].length) { trunks.push({ d: `M ${tx} ${ty} L ${tx} ${far}`, c: col, g }); tips.push({ x: tx, y: ty, c: col }); }
    });
    setGeo({ w: wr.width, h: wr.height, trunks, br, tips });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [list]);

  useEffect(() => {
    compute();
    const ro = new ResizeObserver(compute); if (wrap.current) ro.observe(wrap.current);
    const t = setTimeout(compute, 400);
    return () => { ro.disconnect(); clearTimeout(t); };
  }, [compute]);

  const tile = "rounded-2xl border-[3px] border-line bg-[#f0f0f0] p-3 shadow-[6px_6px_0_var(--line)]";
  return (
    <>
      {/* Desktop: the logo sits in the middle and four coloured branches grow from its bracket tips */}
      <div ref={wrap} className="relative hidden lg:block">
        <svg key={list.map((e) => e.slug).join()} aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 overflow-visible" width={geo.w} height={geo.h}>
          {geo.trunks.map((t) => <path key={t.g} d={t.d} pathLength={1} className="branch" style={{ stroke: t.c, opacity: hot === null ? 1 : 0.4 }} />)}
          {geo.br.map((p) => <path key={p.i} d={p.d} pathLength={1} className="branch" style={{ stroke: p.c, animationDelay: `${0.5 + p.i * 0.08}s`, opacity: hot === null || hot === p.i ? 1 : 0.35 }} />)}
          {hot !== null && geo.br.filter((p) => p.i === hot).map((p) => <path key="route" d={p.full} className="route" style={{ stroke: p.c }} />)}
          {geo.br.map((p) => <circle key={`n${p.i}`} cx={p.ex} cy={p.ey} r={hot === p.i ? 9 : 6} className="node" style={{ fill: p.c }} />)}
          {!reduce && geo.br.map((p) => {
            const begin = `${1.4 + (p.i % 4) * 0.45}s`;
            return (
              <circle key={`d${p.i}`} r={hot === p.i ? 6.5 : 4.5} opacity={0} className="pulse-dot" style={{ stroke: p.c }}>
                <set attributeName="opacity" to="1" begin={begin} />
                <animateMotion dur={`${2.6 + (p.i % 3) * 0.4}s`} begin={begin} repeatCount="indefinite" path={p.full} calcMode="spline" keyTimes="0;1" keyPoints="0;1" keySplines=".4 0 .6 1" />
              </circle>
            );
          })}
          {geo.tips.map((t, i) => <circle key={i} cx={t.x} cy={t.y} r={7} className="tip" style={{ stroke: t.c }} />)}
        </svg>
        <div className="relative z-10 grid grid-cols-[minmax(0,1fr),16rem,minmax(0,1fr)] gap-x-14">
          {[0, 1, 2, 3].map((g) => {
            const left = g % 2 === 0, top = g < 2;
            return (
              <div key={g} className={`flex gap-6 ${top ? "row-start-1 flex-col-reverse self-end pb-6" : "row-start-3 flex-col self-start pt-6"} ${left ? "col-start-1" : "col-start-3"}`}>
                {groups[g].map((i) => (
                  <div key={list[i].slug} ref={(el) => { cards.current[i] = el; }} className="card-in" style={{ animationDelay: `${0.7 + i * 0.08}s` }}
                    onMouseEnter={() => setHot(i)} onMouseLeave={() => setHot(null)} onFocus={() => setHot(i)} onBlur={() => setHot(null)}>
                    <EventCard event={list[i]} full />
                  </div>
                ))}
              </div>
            );
          })}
          <div className="col-start-2 row-start-2 grid place-items-center py-6">
            <span className={tile}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img ref={logo} src="/brand/gdg-mark.png" alt="GDG logo" className="block w-52" onLoad={compute} />
            </span>
          </div>
        </div>
      </div>

      {/* Smaller screens: a single trunk with the cards hanging off it */}
      <div className="flex flex-col items-center lg:hidden">
        <span className={tile}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/gdg-mark.png" alt="GDG logo" className="block w-40" />
        </span>
        {list.map((e, i) => (
          <Fragment key={e.slug}>
            <span aria-hidden className="spine h-8 w-2 rounded-full" style={{ background: `var(--g-${accents[i % 4]})`, "--d": `${i * 0.3}s` } as React.CSSProperties} />
            <div className="card-in w-full" style={{ animationDelay: `${i * 0.08}s` }}><EventCard event={e} full /></div>
          </Fragment>
        ))}
      </div>
    </>
  );
}
