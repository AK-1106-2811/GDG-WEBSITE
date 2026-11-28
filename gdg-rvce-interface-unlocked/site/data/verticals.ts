// Sample content only. Leads come from data/team.ts so both pages always agree.
import { team } from "./team";
const leadsOf = (id: string) => team.filter((m) => m.leads.includes(id)).map((m) => m.name);

export type V = { id: string; name: string; short: string; tag: string; accent: "blue" | "red" | "yellow" | "green";
  x: number; y: number; h: number; blurb: string; leads: string[] };

export const verticals: V[] = [
  { id: "dev", name: "Development", short: "Dev", tag: "Web", accent: "blue", x: 1, y: 1, h: 78, leads: leadsOf("dev"),
    blurb: "Web and app builders. We ship real projects and learn from each other's pull requests." },
  { id: "aiml", name: "AIML", short: "AIML", tag: "AI", accent: "red", x: 6, y: 1, h: 92, leads: leadsOf("aiml"),
    blurb: "From first models to useful AI apps: study groups, hands-on labs and demo days." },
  { id: "research", name: "Research", short: "Research", tag: "Research", accent: "yellow", x: 11, y: 1, h: 70, leads: leadsOf("research"),
    blurb: "Read papers, run small experiments and explain findings in plain language." },
  { id: "oss", name: "Open Source", short: "Open Source", tag: "Open Source", accent: "green", x: 1, y: 5, h: 74, leads: leadsOf("oss"),
    blurb: "Make your first pull request, find a project you love and keep contributing." },
  { id: "cloud", name: "Cloud", short: "Cloud", tag: "Cloud", accent: "blue", x: 11, y: 5, h: 84, leads: leadsOf("cloud"),
    blurb: "Deploy, scale and break things safely. Labs, study jams and certification buddies." },
  { id: "cp", name: "Competitive Programming", short: "CP", tag: "CP", accent: "red", x: 3, y: 9, h: 72, leads: leadsOf("cp"),
    blurb: "Weekly problem sets, contests and friendly rivalry. Algorithms are a team sport." },
  { id: "cyber", name: "Cybersecurity", short: "Cyber", tag: "Security", accent: "yellow", x: 9, y: 9, h: 80, leads: leadsOf("cyber"),
    blurb: "Learn how things break so you can build them safer. CTFs and security basics." },
];

export const leadsForEvent = (tags: string[]) => verticals.find((v) => tags.includes(v.tag))?.leads ?? [];
