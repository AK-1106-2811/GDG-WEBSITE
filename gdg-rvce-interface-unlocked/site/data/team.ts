// Sample content only. Made-up names, illustrated sample images, no real personal data. `leads` = vertical ids (see data/verticals.ts),
// which is the single source for the leads shown in the Home game popups.
export type Member = {
  name: string; role: string; branch: string; photo: string | null;
  bio: string; linkedin: string; github: string;
  quote: string; building: string; skills: string[]; core?: boolean; leads: string[];
};
const u = "/lost";
const m = (name: string, role: string, branch: string, leads: string[], quote: string, building: string, skills: string[], core = false): Member =>
  ({ name, role, branch, photo: "/team/" + name.toLowerCase().replace(/ /g, "-") + ".svg", bio: u, linkedin: u, github: u, quote, building, skills, core, leads });

export const team: Member[] = [
  m("Asha Verma", "Chapter Lead · Open Source Lead", "CSE ’26", ["oss"], "Building local AI tools and a hacker culture across campus.", "A campus navigation app, open source and open to contributors.", ["Python", "Git", "Mentoring"], true),
  m("Meera Nair", "Design Lead", "ISE ’27", [], "Every pixel has an opinion, so we listen to all of them.", "A shared design system for chapter events.", ["Figma", "Accessibility", "Motion"], true),
  m("Kabir Shah", "Events Lead · CP Lead", "CSE ’27", ["cp"], "Can find a projector in any building.", "A run-of-show template for hack nights.", ["Logistics", "C++", "Algorithms"], true),
  m("Divya Rao", "Content Lead", "ECE ’27", [], "If it is not written down, it did not happen.", "Recaps and notes for every past event.", ["Writing", "Video", "Social"], true),
  m("Rohan Iyer", "Development Lead", "CSE ’26", ["dev"], "Ships on Fridays, regrets nothing.", "The chapter website you are on right now.", ["React", "TypeScript", "APIs"]),
  m("Sameer Pai", "Development Lead", "ISE ’27", ["dev"], "Tabs over spaces, but only on weekends.", "A tiny component library for student projects.", ["Next.js", "Tailwind", "Testing"]),
  m("Isha Kulkarni", "AIML Lead", "CSE (AIML) ’26", ["aiml"], "Models are easy. Good questions are hard.", "A study-notes summariser for exam season.", ["Python", "PyTorch", "Prompting"]),
  m("Neha Menon", "AIML Lead", "CSE (AIML) ’27", ["aiml"], "Show the demo first, explain the maths second.", "A weekly AI paper-and-demo night.", ["ML basics", "Data viz", "Gemini API"]),
  m("Aarav Joshi", "Research Lead", "ECE ’26", ["research"], "A good paper is a conversation across years.", "A reading-circle archive with plain-language notes.", ["Reading", "Experiments", "LaTeX"]),
  m("Priya Hegde", "Research Lead", "ISE ’26", ["research"], "Curiosity first, citations second.", "A beginner guide to writing a first paper.", ["Statistics", "Python", "Writing"]),
  m("Vikram Rao", "Open Source Lead", "CSE ’27", ["oss"], "Your first pull request is a big deal. We will cheer.", "Good-first-issue lists for chapter projects.", ["Git", "Docs", "Code review"]),
  m("Tarun Gowda", "Cloud Lead", "ISE ’26", ["cloud"], "Deploy early, break things safely.", "A free-tier lab guide for first-time cloud users.", ["Cloud basics", "Docker", "CI/CD"]),
  m("Anjali Bhat", "Cloud Lead", "CSE ’27", ["cloud"], "If it is not automated, it is a bug waiting to happen.", "Study-jam labs that run in one click.", ["Kubernetes", "Terraform", "Linux"]),
  m("Rhea Dsouza", "CP Lead", "CSE ’26", ["cp"], "Algorithms are a team sport.", "A weekly problem set with hints, not spoilers.", ["Graphs", "DP", "C++"]),
  m("Manav Reddy", "Cybersecurity Lead", "ECE ’26", ["cyber"], "Learn how it breaks so you can build it safer.", "Beginner CTF challenges on a safe practice platform.", ["Web security", "Linux", "Crypto basics"]),
  m("Sneha Kamath", "Cybersecurity Lead", "ISE ’27", ["cyber"], "Security is a habit, not a feature.", "A security checklist for student projects.", ["Networking", "Forensics", "Scripting"]),
];
