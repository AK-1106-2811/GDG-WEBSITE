import Link from "next/link";
import TeamShowcase from "@/components/TeamShowcase";
import { team } from "@/data/team";
import { verticals } from "@/data/verticals";

const stats = [
  [String(team.length), "Students on the team", "bg-gblue"],
  [String(verticals.length), "Verticals, each with its own leads", "bg-gyellow"],
  ["1 mission", "Ship cool things, together", "bg-ggreen"],
];

export default function TeamPage() {
  return (
    <div>
      <section className="grid items-end gap-8 lg:grid-cols-[1.4fr,1fr]">
        <div>
          <p className="flex flex-wrap gap-2">
            <span className="chip bg-gblue text-on-accent">Crew ’26–27</span>
            <span className="chip bg-ggreen text-on-accent">Peer to peer</span>
            <span className="chip">RVCE Bengaluru</span>
          </p>
          <h1 className="mt-5 font-display text-5xl font-bold leading-[1.05] sm:text-7xl">
            Meet the <mark className="bg-gyellow px-2 text-on-accent">humans</mark> behind GDG.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted">
            The student developers, designers and organisers who plan, build and host everything. Spin the ring, filter by vertical and see what each person is working on.
          </p>
        </div>
        <aside className="nb bg-gyellow p-5 text-on-accent">
          <p className="font-mono text-xs font-bold uppercase">Looking for a vertical?</p>
          <p className="mt-2 text-lg font-bold">Walk our campus map and meet each vertical’s leads in person.</p>
          <Link href="/#campus" className="btn mt-4 bg-bg text-ink">Open the campus map →</Link>
        </aside>
      </section>

      <ul className="mt-10 grid gap-5 md:grid-cols-3">
        {stats.map(([big, label, c]) => (
          <li key={label} className="nb flex items-center gap-4 p-4">
            <span aria-hidden className={`${c} h-12 w-12 shrink-0 border-[3px] border-line`} />
            <p><span className="block text-2xl font-bold leading-none">{big}</span><span className="text-sm text-muted">{label}</span></p>
          </li>
        ))}
      </ul>

      <TeamShowcase />

      <section aria-labelledby="join" className="nb mt-14 bg-gyellow p-6 text-center text-on-accent sm:p-12">
        <p className="chip bg-bg text-ink">Open calls and cohorts</p>
        <h2 id="join" className="mx-auto mt-4 max-w-3xl font-display text-3xl font-bold sm:text-5xl">Want to lead a vertical or run an event with us?</h2>
        <p className="mx-auto mt-4 max-w-xl text-lg">Applications for the next crew open soon. You do not need a perfect CGPA, just curiosity to learn and ship.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link href="/lost" className="btn bg-gblue">Join the community chat</Link>
          <Link href="/events" className="btn bg-bg text-ink">See upcoming events</Link>
        </div>
      </section>
    </div>
  );
}
