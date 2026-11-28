import Link from "next/link";
import { Suspense } from "react";
import EventsBrowser from "@/components/EventsBrowser";
import { events } from "@/data/events";
import { verticals } from "@/data/verticals";

const stats = [
  [events.filter((e) => e.status === "upcoming").length, "Upcoming", "bg-gblue"],
  [events.filter((e) => e.status === "past").length, "Past events", "bg-gred"],
  [verticals.length, "Verticals", "bg-ggreen"],
] as const;

export default function EventsPage() {
  return (
    <div>
      <section className="grid items-end gap-8 lg:grid-cols-[1.5fr,1fr]">
        <div>
          <p className="flex flex-wrap gap-2">
            <span className="chip bg-gyellow text-on-accent">Semester roadmap ’26–27</span>
            <span className="chip bg-ggreen text-on-accent">All skill levels welcome</span>
          </p>
          <h1 className="mt-5 font-display text-5xl font-bold leading-[1.05] sm:text-7xl">
            Workshops, jams &amp; <mark className="bg-gred px-2 text-on-accent">late-night</mark> sprints.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-muted">Hands-on sessions, hack nights and showcases run by RVCE students. Bring a laptop, a charger and a curious mind.</p>
        </div>
        <ul className="grid grid-cols-3 gap-3">
          {stats.map(([n, l, c]) => (
            <li key={l} className="nb p-3 sm:p-4">
              <span aria-hidden className={`${c} mb-2 block h-3 w-8 border-2 border-line`} />
              <span className="block text-3xl font-bold leading-none">{n}</span>
              <span className="text-xs text-muted sm:text-sm">{l}</span>
            </li>
          ))}
        </ul>
      </section>
      <div className="mt-10"><Suspense fallback={null}><EventsBrowser /></Suspense></div>
      <section aria-labelledby="talk" className="nb mt-14 bg-gyellow p-6 text-on-accent sm:p-10">
        <p className="chip bg-bg text-ink">Call for speakers</p>
        <h2 id="talk" className="mt-4 max-w-3xl font-display text-3xl font-bold sm:text-4xl">Got a project, paper or weekend hack? Give a 10-minute lightning talk.</h2>
        <p className="mt-3 max-w-2xl text-lg">You do not need to be a veteran. If you solved an interesting bug or built something fun, the community wants to hear it.</p>
        <div className="mt-6 flex flex-wrap gap-4">
          <Link href="/lost" className="btn bg-bg text-ink">Share a talk idea →</Link>
          <Link href="/lost" className="btn bg-gblue">Speaker guidelines</Link>
        </div>
      </section>
    </div>
  );
}
