# GDG RVCE · Interface Unlocked — our workspace

Solo entry, built as a two-person loop: **you steer the design, Claude proposes and codes.**

```
gdg-rvce-interface-unlocked/
├── README.md                  ← you are here
├── workspace/                 ← thinking, ideas, decisions (no code)
│   ├── 00-brief/              ← challenge rules + checklist
│   ├── 01-your-ideas/         ← YOUR input: sketches, references, vibes
│   ├── 02-claude-proposals/   ← CLAUDE's input: directions, tokens, wireframes
│   ├── 03-decisions/          ← what we locked in, and why
│   └── 04-submission/         ← design note, README draft, screenshots list
└── site/                      ← Next.js + Tailwind (the real deliverable)
    ├── app/                   ← Home, Events (+ detail), Team
    ├── components/            ← reusable UI
    ├── data/                  ← mock data (events, team)
    └── lib/
```

## How we work (every session)

1. **Open** `workspace/03-decisions/DECISIONS.md` and paste it at the start of a new chat so Claude has the current state.
2. **You** add anything to `01-your-ideas/IDEAS.md` (text, links, screenshots uploaded in chat).
3. **Claude** responds in `02-claude-proposals/` with options and a recommendation.
4. **You pick**, we log it in `DECISIONS.md`, Claude implements in `site/`.
5. Repeat per page: Home → Events → Team → mobile pass → a11y pass → polish.

## Run the site

```bash
cd site
npm install
npm run dev     # http://localhost:3000
```
