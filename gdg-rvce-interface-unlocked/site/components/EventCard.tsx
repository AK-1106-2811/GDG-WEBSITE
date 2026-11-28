import Link from "next/link";
import type { EventItem } from "@/data/events";
import { leadsForEvent } from "@/data/verticals";
import { fill } from "@/lib/format";

export default function EventCard({ event, full }: { event: EventItem; full?: boolean }) {
  const d = new Date(event.date + "T00:00:00"), leads = leadsForEvent(event.tags);
  return (
    <article className="nb relative flex h-full flex-col gap-3 p-5 transition-transform hover:-translate-y-1 has-[:focus-visible]:outline has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink">
      <div className="flex gap-4">
        <div aria-hidden className={`${fill[event.accent]} grid h-[4.5rem] w-[4.5rem] shrink-0 place-items-center border-[3px] border-line text-on-accent`}>
          <div className="text-center leading-none">
            <div className="text-3xl font-bold">{d.getDate()}</div>
            <div className="font-mono text-xs font-bold uppercase">{d.toLocaleDateString("en-IN", { month: "short" })}</div>
          </div>
        </div>
        <div className="min-w-0">
          <p className="font-mono text-xs uppercase text-muted">{event.mode} · {event.tags.join(" / ")}{event.status === "past" ? " · recap" : ""}</p>
          <h3 className="mt-1 text-xl font-bold leading-snug">
            <Link href={`/events/${event.slug}`} className="after:absolute after:inset-0 hover:underline focus-visible:outline-none">{event.title}</Link>
          </h3>
          {full && <p className="mt-1 font-mono text-xs text-muted">{event.time}</p>}
        </div>
      </div>
      <p className="text-sm text-muted">{event.summary}</p>
      {full && (
        <>
          <ul className="flex flex-wrap gap-2">
            {[event.mode, ...event.tags].map((t) => <li key={t} className="border-2 border-line bg-bg px-2 py-0.5 font-mono text-xs">{t}</li>)}
          </ul>
          <div className="mt-auto flex items-center justify-between gap-3 border-t-2 border-dashed border-line pt-3 text-sm">
            <span className="font-mono text-xs text-muted">{event.status === "past" ? "Recap and notes" : `Led by ${leads.join(" & ") || "the core team"}`}</span>
            <span aria-hidden className="font-bold">Details →</span>
          </div>
        </>
      )}
    </article>
  );
}
