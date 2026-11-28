# GDG on Campus RVCE: website

Entry for the **GDG RVCE Interface Unlocked** UI Design Challenge. A playful, neo-brutalist take on the community website: **Home**, **Events** and **Team**, fully responsive, with light and dark themes.

> **Live demo:**https://gdg-website-beta.vercel.app/ · **Design note:** [`../workspace/04-submission/DESIGN_NOTE.md`](../workspace/04-submission/DESIGN_NOTE.md)

## Screenshots

_Add images to `docs/screenshots/` and link them here:_ Home (desktop and mobile), Events tree, Event detail, Team carousel, Fallback page.

## What is in it

- **Opening animation:** the < and > of the logo fly in and join; click the title to dive into the gap. App-style tiles float and then drift away.
- **Home:** a hero, a 2.5D isometric mini-game with an Android-robot hero (seven GDG verticals as buildings, wandering robots, a drone, popups with events, leads and links), a next-event spotlight with countdown, community links and a recap. The game is a still frame until you click.
- **Events:** search (press `/`), upcoming/past tabs, topic chips and sort. The list is drawn as a **tree**: the logo in the middle, four branches in the logo's colours, moving dots along the branches, hover or focus to light up a path. A single trunk on small screens. Event detail pages have a countdown, agenda and details.
- **Team:** a looping 3D carousel with sample portraits, filters by vertical, a slider, optional auto-orbit, and an intro panel that opens when you click a card.
- **Fallback page:** every link that has no page yet (and any unknown URL) lands on a clearly labelled 404 fallback with an optional catch-the-packets game and poppable 404 balloons.
- **Details:** Google-colour cursor with a soft trail, click halo, page transitions, drifting Google-colour stripes that flash when you click the background, light and dark themes.

## Design in a nutshell

Neo-brutalist bento: thick outlines, hard shadows, flat colour tiles. The four Google colours carry meaning (each vertical has one). Dark ink text on every colour for contrast (4.6 to 10.5:1). Space Grotesk for text, JetBrains Mono for labels.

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
