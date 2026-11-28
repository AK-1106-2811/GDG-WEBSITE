# GDG on Campus RVCE: website

Entry for the **GDG RVCE Interface Unlocked** UI Design Challenge. A playful, neo-brutalist take on the community website: **Home**, **Events** and **Team**, fully responsive, with light and dark themes.

> **Live demo:**https://gdg-website-beta.vercel.app/ · 

## Screenshots

Screenshots are in gdg-rvce-interface-unlocked/site/public/ScreenShots(Paste it in the search bar)

## What is in it

- **Opening animation:** the < and > of the logo fly in and join; click the title to dive into the gap. App-style tiles float and then drift away.
- **Home:** a hero, a 2.5D isometric mini-game with an Android-robot hero (seven GDG verticals as buildings, wandering robots, a drone, popups with events, leads and links), a next-event spotlight with countdown, community links and a recap. The game is a still frame until you click.
- **Events:** search (press `/`), upcoming/past tabs, topic chips and sort. The list is drawn as a **tree**: the logo in the middle, four branches in the logo's colours, moving dots along the branches, hover or focus to light up a path. A single trunk on small screens. Event detail pages have a countdown, agenda and details.
- **Team:** a looping 3D carousel with sample portraits, filters by vertical, a slider, optional auto-orbit, and an intro panel that opens when you click a card.
- **Fallback page:** every link that has no page yet (and any unknown URL) lands on a clearly labelled 404 fallback with an optional catch-the-packets game and poppable 404 balloons.
- **Details:** Google-colour cursor with a soft trail, click halo, page transitions, drifting Google-colour stripes that flash when you click the background, light and dark themes.

## Design Note:

## Short Design Note

**Walk in. Learn it. Ship it.**

I wanted the GDG RVCE site to feel like a place you walk into, not a brochure you scroll past. So the style is **neo-brutalist bento**: thick outlines, hard offset shadows and flat colour tiles on a tidy grid. It is playful and a little raw, which suits a student-built community, but every screen has one clear focus so it never turns into noise. On Home, a tiny isometric campus adds the "place" feeling.

**Colour.** The four Google colours do the work, and they mean something: each GDG vertical owns one, and that colour follows it from the Home map to its event cards and the team carousel. Text on every colour is dark ink, never white (white would only reach 1.7 to 3.9:1 on these colours; ink gets 4.6 to 10.5:1, which passes WCAG AA). Light and dark themes share one set of tokens, so both stay consistent.

**Type.** Space Grotesk for headings and body: friendly, geometric, slightly quirky. JetBrains Mono for dates, badges and labels, a nod to the developers who use the site. Both are open source (SIL OFL) and credited in the footer.

**Brand.** The official logo is used as supplied: plain crops, never recoloured, redrawn or distorted. In the opening animation its two halves only slide and scale evenly; nothing is stretched or squashed. We use the four Google colours, the chapter name, and a footer line saying this is community-run and not an official Google product. Fonts and the Android robot (CC BY 3.0) are credited, no other company's logos appear, and all content is sample content.

**Principles we followed**
- One focus per screen; hierarchy through size and colour
- Consistency: shared tokens and components (cards, buttons, chips), so it can grow into the full site
- Colour with meaning, not decoration
- Playful but purposeful: every interaction teaches something about the community
- Accessible by default: contrast, visible focus, keyboard control, labels and alt text, reduced motion respected
- Light by design: effects pause, stop or switch off when they are not needed

## Additional Details

- **Opening:** the < and > of the logo fly in and join. Click the title and the camera dives into the gap while app-style tiles float away.
- **Home mini-game:** a 2.5D campus with an Android-robot hero. Seven verticals are seven buildings; walk up for their events, leads and a link to the filtered events page. Robots wander, a drone flies, a fountain runs. It is a still frame until you click.
- **Events as a tree:** the logo sits in the centre and four branches, in the colours of its tips, grow out to the event cards. Dots travel along the branches and hovering a card lights its path. Search (press /), filters, sort and a countdown too. On phones it becomes a single trunk.
- **Team:** a looping 3D carousel with filters by vertical; click a person for their intro. Leads come from one data file, so the Team page and the game always agree.
- **Fallback page:** any link with no page opens a clearly labelled 404 fallback (caution tape, big 404) with an optional catch-the-packets game and poppable 404 balloons.
- **Small details:** Google-colour cursor with a soft trail, click halo, page transitions, drifting Google-colour stripes that flash when you click the background, light and dark themes.
- **Responsible:** no tracking, RSVP counters or chat; sample content only (names and portraits are for representation); touch and reduced-motion users get a calmer experience. Each page loads about 95 to 104 kB of JavaScript (from the production build).
- **Notes for reviewers:** the logo sits on its own light tile because the supplied file is not transparent. The chapter name is our assumption until the organisers confirm it. If the split-logo intro is too much, it is one component to remove.
- **Stack:** Next.js 14, Tailwind CSS, TypeScript, static data, canvas and SVG.

## Tech

Next.js 14 (App Router) · React 18 · TypeScript · Tailwind CSS · HTML canvas and SVG. Static mock data, no backend.

## Getting started

Needs Node.js 18.17 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

Production check: `npm run build && npm start`. Deploys to Vercel with no extra settings.

## Project structure

```
app/            routes: / · /events · /events/[slug] · /team · /lost (fallback) · not-found · template (page transitions)
components/     Intro, GameCard (home game), EventTree, EventsBrowser, TeamShowcase, LostGame, SiteNav, SiteFooter, effects
data/           events.ts, team.ts, verticals.ts (leads come from team.ts, so pages always agree)
lib/            small helpers (colours, date formatting)
public/brand/   the supplied GDG logo (plain crops)
public/team/    sample illustrated portraits
```

## Accessibility and performance

- Dark ink on every Google colour (AA contrast), visible focus states, skip link, labelled controls, alt text.
- Carousel and game work with the keyboard; the Home game also has a plain list of verticals as an alternative.
- `prefers-reduced-motion` is respected: the intro, cursor trail, background effects and auto-orbit switch off.
- Effects are light: the Home game draws one still frame until clicked, the carousel draws only nearby cards, and touch devices skip the cursor trail. Each page loads about 95 to 104 kB of JavaScript (production build).

## Brand and credits

- **GDG logo:** supplied by the organisers, used as supplied (plain crops, never recoloured or redrawn). It sits on a light tile because the file is not transparent. Replace `public/brand/*` with an SVG or transparent PNG when available.
- **Name:** "GDG on Campus RVCE". Update if the organisers specify otherwise.
- This is a community-run site and **not an official Google product**.
- **Fonts:** Space Grotesk and JetBrains Mono via Google Fonts (SIL Open Font License).
- **Android robot:** reproduced or modified from work created and shared by Google, used under CC BY 3.0 (drawn in code).
- **Portraits, app-style tiles, scenery:** illustrated for this project. No other company's logos or artwork.

## Challenge rules

Sample content only (names, events, links and portraits are made up). No analytics, RSVP or interest counters, attendee lists, comments or live chat. The only stored value is the fallback game's best score, kept in your own browser.
