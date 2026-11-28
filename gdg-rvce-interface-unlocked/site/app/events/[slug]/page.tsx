import Link from "next/link";
import { notFound } from "next/navigation";
import { events } from "@/data/events";
import { fill, formatDate } from "@/lib/format";
import { leadsForEvent } from "@/data/verticals";
import Countdown from "@/components/Countdown";

export function generateStaticParams() {
  return events.map((e) => ({ slug: e.slug }));
}

export default function EventDetail({ params }: { params: { slug: string } }) {
  const e = events.find((x) => x.slug === params.slug);
  if (!e) notFound();
  const upcoming = e.status === "upcoming";
  return (
    <article>
      <Link href="/events" className="font-bold underline underline-offset-4">← All events</Link>
      <header className={`nb mt-4 p-6 text-on-accent sm:p-10 ${fill[e.accent]}`}>
        <p className="font-mono text-sm font-bold uppercase">{upcoming ? "Upcoming" : "Past event"} · {e.mode}</p>
        <h1 className="mt-2 font-display text-4xl font-bold sm:text-6xl">{e.title}</h1>
        {upcoming && <div className="mt-6"><Countdown to={e.start} /></div>}
      </header>
      <div className="mt-10 grid gap-8 md:grid-cols-[1fr,21rem]">
        <div>
          <h2 className="text-2xl font-bold">About this event</h2>
          <p className="mt-3 max-w-prose text-lg">{e.about}</p>
          <h2 className="mt-8 text-2xl font-bold">Agenda</h2>
          <ol className="mt-3 space-y-2">
            {e.agenda.map((a, i) => (
              <li key={a} className="flex items-center gap-3"><span aria-hidden className="grid h-8 w-8 place-items-center border-[3px] border-line font-mono text-sm font-bold">{i + 1}</span>{a}</li>
            ))}
          </ol>
        </div>
        <aside className="nb h-fit p-5">
          <h2 className="text-xl font-bold">Details</h2>
          <dl className="mt-3 grid grid-cols-[auto,1fr] gap-x-4 gap-y-2">
            <dt className="text-muted">Date</dt><dd className="font-medium">{formatDate(e.date)}</dd>
            <dt className="text-muted">Time</dt><dd className="font-medium">{e.time}</dd>
            <dt className="text-muted">Format</dt><dd className="font-medium">{e.mode}</dd>
            <dt className="text-muted">{e.mode === "Online" ? "Link" : "Venue"}</dt><dd className="font-medium">{e.venue}</dd>
            <dt className="text-muted">Led by</dt><dd className="font-medium">{leadsForEvent(e.tags).join(" & ") || "The core team"}</dd>
          </dl>
          {upcoming
            ? <Link href={e.registerUrl} className="btn mt-6 w-full justify-center bg-gblue">Register</Link>
            : <p className="mt-6 border-[3px] border-line p-3 font-bold">This event has ended. Catch the next one!</p>}
        </aside>
      </div>
    </article>
  );
}
