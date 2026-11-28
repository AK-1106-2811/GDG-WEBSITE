import Link from "next/link";
import { events } from "@/data/events";
import { verticals, leadsForEvent } from "@/data/verticals";
import { fill, formatDate } from "@/lib/format";
import EventCard from "@/components/EventCard";
import Countdown from "@/components/Countdown";
import GameCard from "@/components/GameCard";

const community = [["Community chat", "Say hi, ask doubts, get feedback"], ["GitHub", "Open-source project repositories"], ["YouTube", "Session replays and workshops"], ["Newsletter", "Curated dev digests and opportunities"]];

export default function Home() {
  const up = events.filter((e) => e.status === "upcoming");
  const next = up[0], recap = events.find((e) => e.status === "past")!;
  const leads = leadsForEvent(next.tags).join(" & ") || "the core team";
  return (
    <div className="space-y-14">
      <section className="grid items-center gap-10 lg:grid-cols-[1fr,1fr] xl:gap-16">
        <div>
          <p className="chip gap-2 bg-bg"><span aria-hidden className="h-2.5 w-2.5 rounded-full bg-gblue" />GDG on Campus · RVCE chapter</p>
          <h1 className="mt-6 flex flex-col items-start gap-3 font-display text-5xl font-bold leading-none sm:gap-4 sm:text-7xl xl:text-8xl">
            <span className="block py-1">Walk in.</span>
            <mark className="block rounded-md bg-gyellow px-3 py-1 text-on-accent">Learn it.</mark>
            <mark className="block rounded-md bg-ggreen px-3 py-1 text-on-accent">Ship it.</mark>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted">
            A friendly, high-energy student developer community at RVCE. Join hands-on hack nights, build alongside curious peers and ship something real.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/events" className="btn bg-gblue">Explore upcoming events →</Link>
            <Link href="/team" className="btn bg-gyellow">Meet the team</Link>
          </div>
        </div>

        <div className="rounded-3xl border-[3px] border-line bg-[#0e1013] p-4 text-[#f4f6f8] shadow-[8px_8px_0_var(--line)] sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <p className="font-mono text-xs font-bold uppercase tracking-wide text-ggreen">● Campus tracks &amp; labs</p>
            <span className="rounded-full bg-[#1f242b] px-3 py-1 text-xs">Season ’26</span>
          </div>
          <GameCard />
          <h2 className="mt-5 text-2xl font-bold">Meet the GDG <span className="text-ggreen">verticals.</span></h2>
          <p className="mt-1 text-sm text-[#b9c0ca]">Seven tracks run by peer mentors. Walk the map, or jump straight to a track’s events.</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {verticals.map((v) => (
              <li key={v.id}>
                <Link href={`/events?tag=${encodeURIComponent(v.tag)}`} className="flex items-center gap-2 rounded-xl border border-[#3b4048] px-3 py-2 text-sm hover:bg-[#1f242b]">
                  <span aria-hidden className={`h-2.5 w-2.5 rounded-full ${fill[v.accent]}`} />{v.name}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/events" className="btn mt-5 w-full justify-between bg-gyellow">Explore all events <span aria-hidden>→</span></Link>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr,26rem] xl:grid-cols-[1fr,29rem] xl:gap-8">
        <div className="space-y-10">
          <section aria-label="Next event" className="nb bg-gblue p-6 text-on-accent sm:p-8">
            <p className="inline-flex items-center gap-2 border-2 border-line bg-white px-2 py-0.5 font-mono text-xs font-bold uppercase">● Next up spotlight</p>
            <h2 className="mt-4 font-display text-3xl font-bold leading-tight sm:text-5xl">{next.title}</h2>
            <p className="mt-3 text-lg font-medium">{formatDate(next.date)} · {next.time} · {next.mode} @ {next.venue}</p>
            <p className="mt-6 font-mono text-xs font-bold uppercase">Starts in</p>
            <div className="mt-2"><Countdown to={next.start} /></div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t-[3px] border-line pt-5">
              <Link href={`/events/${next.slug}`} className="btn bg-bg text-ink">Details &amp; registration →</Link>
              <p className="font-bold">Led by {leads}</p>
            </div>
          </section>

          <section aria-labelledby="up">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 id="up" className="flex items-center gap-3 text-2xl font-bold">Coming up <span className="rounded-full bg-ink px-2.5 py-0.5 text-xs text-bg">{up.length - 1} more</span></h2>
              <Link href="/events" className="font-bold text-gblue underline underline-offset-4">View all calendar →</Link>
            </div>
            <div className="grid gap-5 md:grid-cols-2">{up.slice(1, 3).map((e) => <EventCard key={e.slug} event={e} />)}</div>
          </section>
        </div>

        <div className="space-y-6">
          <section id="community" aria-labelledby="cl" className="nb scroll-mt-24 bg-gyellow p-6 text-on-accent">
            <h2 id="cl" className="text-2xl font-bold">Community links</h2>
            <ul className="mt-4 space-y-3">
              {community.map(([t, s]) => (
                <li key={t}>
                  <Link href="/lost" className="flex items-center justify-between gap-3 border-[3px] border-line bg-bg p-3 text-ink shadow-[4px_4px_0_var(--line)] transition-transform hover:-translate-y-0.5">
                    <span><span className="block font-bold">{t}</span><span className="text-sm text-muted">{s}</span></span><span aria-hidden className="text-xl font-bold">›</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="rc" className="nb bg-ggreen p-6 text-on-accent">
            <p className="flex justify-between gap-3 font-mono text-xs font-bold uppercase"><span className="border-2 border-line bg-white px-2 py-0.5">Latest recap</span><span>Held {formatDate(recap.date)}</span></p>
            <h2 id="rc" className="mt-4 text-2xl font-bold">{recap.title}</h2>
            <p className="mt-2">{recap.summary}</p>
            <dl className="mt-5 grid grid-cols-2 gap-3 border-y-[3px] border-line py-4 text-center">
              <div><dt className="font-mono text-xs uppercase">Format</dt><dd className="text-lg font-bold">{recap.mode}</dd></div>
              <div><dt className="font-mono text-xs uppercase">Track</dt><dd className="text-lg font-bold">{recap.tags[0]}</dd></div>
            </dl>
            <Link href={`/events/${recap.slug}`} className="btn mt-5 w-full justify-center bg-bg text-ink">Read the recap &amp; notes →</Link>
          </section>
        </div>
      </div>
    </div>
  );
}
