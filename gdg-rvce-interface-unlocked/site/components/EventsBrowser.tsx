"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { events } from "@/data/events";
import { leadsForEvent } from "@/data/verticals";
import { formatDate } from "@/lib/format";
import EventTree from "./EventTree";
import Countdown from "./Countdown";

const tabs = ["upcoming", "past", "all"] as const;
const titles = { upcoming: "Upcoming workshops and sessions", past: "Past events and recaps", all: "All events" };

export default function EventsBrowser() {
  const sp = useSearchParams(), initTag = sp.get("tag");
  const [q, setQ] = useState("");
  const [tab, setTab] = useState<(typeof tabs)[number]>(initTag ? "all" : "upcoming");
  const [tag, setTag] = useState(initTag || "All");
  const [sort, setSort] = useState<"soonest" | "latest">("soonest");
  const box = useRef<HTMLInputElement>(null);
  const tags = useMemo(() => ["All", ...Array.from(new Set(events.flatMap((e) => e.tags)))], []);
  const count = (t: (typeof tabs)[number]) => (t === "all" ? events.length : events.filter((e) => e.status === t).length);

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "/" && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement)) { e.preventDefault(); box.current?.focus(); } };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, []);

  const dir = (tab === "past" ? -1 : 1) * (sort === "latest" ? -1 : 1);
  const matches = events
    .filter((e) => (tab === "all" || e.status === tab) && (tag === "All" || e.tags.includes(tag)) && (e.title + " " + e.summary + " " + e.tags.join(" ")).toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => dir * (new Date(a.start).getTime() - new Date(b.start).getTime()));
  // The flagship is only pulled out when nothing is filtered, so counts always add up.
  const flagship = tab === "upcoming" && !q && tag === "All" && sort === "soonest" ? matches[0] : undefined;
  const list = flagship ? matches.slice(1) : matches;
  const leads = flagship ? leadsForEvent(flagship.tags).join(" & ") || "the core team" : "";

  return (
    <div>
      <div className="nb p-4 sm:p-5">
        <div className="grid gap-4 lg:grid-cols-[1fr,auto] lg:items-end">
          <label className="block font-bold">Search events
            <span className="relative mt-1 block">
              <input ref={box} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try “flutter”, “cloud” or “CTF”"
                className="block min-h-12 w-full border-[3px] border-line bg-bg px-3 pr-12 font-normal" />
              <kbd aria-hidden className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 border-2 border-line px-1.5 font-mono text-xs text-muted">/</kbd>
            </span>
          </label>
          <div role="group" aria-label="When" className="flex gap-1 rounded-xl border-[3px] border-line bg-bg p-1">
            {tabs.map((t) => (
              <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)}
                className={`min-h-10 flex-1 rounded-lg px-4 font-bold capitalize ${tab === t ? "bg-ink text-bg" : ""}`}>{t} ({count(t)})</button>
            ))}
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div role="group" aria-label="Topic" className="flex flex-wrap gap-2">
            {tags.map((t) => <button key={t} type="button" className="chip normal-case" aria-pressed={tag === t} onClick={() => setTag(t)}>{t === "All" ? "All tracks" : t}</button>)}
          </div>
          <label className="flex items-center gap-2 text-sm font-bold">Sort
            <select value={sort} onChange={(e) => setSort(e.target.value as "soonest" | "latest")} className="min-h-10 border-[3px] border-line bg-bg px-2 font-normal">
              <option value="soonest">Soonest first</option><option value="latest">Latest first</option>
            </select>
          </label>
        </div>
      </div>

      {flagship && (
        <section aria-labelledby="flagship" className="nb mt-8 grid gap-6 bg-gblue p-6 text-on-accent lg:grid-cols-[1.5fr,1fr] lg:p-8">
          <div>
            <p className="font-mono text-xs font-bold uppercase">● Next flagship workshop</p>
            <p className="mt-3 flex flex-wrap gap-2 font-mono text-xs font-bold">
              {[flagship.mode, ...flagship.tags].map((t) => <span key={t} className="border-2 border-line bg-white px-2 py-0.5">{t}</span>)}
            </p>
            <h2 id="flagship" className="mt-4 font-display text-3xl font-bold leading-tight sm:text-5xl">{flagship.title}</h2>
            <p className="mt-3 max-w-xl text-lg">{flagship.about}</p>
            <p className="mt-4 font-bold">Led by {leads}</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <p className="border-[3px] border-line bg-white p-3"><span className="block font-mono text-xs">Date and time</span><span className="font-bold">{formatDate(flagship.date)}, {flagship.time}</span></p>
              <p className="border-[3px] border-line bg-white p-3"><span className="block font-mono text-xs">{flagship.mode === "Online" ? "Link" : "Venue"}</span><span className="font-bold">{flagship.venue}</span></p>
            </div>
          </div>
          <div className="nb self-start bg-bg p-5 text-ink">
            <p className="font-mono text-xs font-bold uppercase">Starts in</p>
            <div className="mt-3"><Countdown to={flagship.start} /></div>
            <Link href={`/events/${flagship.slug}`} className="btn mt-5 w-full justify-center bg-gyellow">Details and registration →</Link>
          </div>
        </section>
      )}

      <div className="mb-4 mt-10 flex flex-wrap items-end justify-between gap-2">
        <h2 className="font-display text-2xl font-bold sm:text-3xl">{titles[tab]}</h2>
        <p aria-live="polite" className="font-mono text-sm text-muted">Showing {matches.length} event{matches.length === 1 ? "" : "s"}</p>
      </div>
      {list.length > 0 && <p className="mb-6 text-sm text-muted">Each branch is an event. The closest one to the logo comes first. Hover or focus a card to light up its path.</p>}
      <EventTree list={list} />
      {flagship && !list.length && matches.length === 1 && <p className="nb p-5 font-bold">That is the only upcoming event for now. More branches will grow soon.</p>}
      {!matches.length && <p className="nb p-5 font-bold">Nothing here yet. Try clearing a filter.</p>}
    </div>
  );
}
