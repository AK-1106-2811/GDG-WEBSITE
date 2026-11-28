# Decisions log (paste this at the start of every new chat)

**Project:** GDG RVCE · Interface Unlocked: Home, Events, Team (Next.js + Tailwind, static data)

| # | Date | Decision | Why | Status |
|---|------|----------|-----|--------|
| 1 | 2026-11-23 | Workspace + Next.js scaffold created | Start point | done |
| 2 |  | Style direction |  | open |
| 3 |  | Colour tokens + contrast checks |  | open |
| 4 |  | Typefaces (Google Fonts, credited) |  | open |
| 5 |  | Signature detail(s) |  | open |

## Open questions
- Which style direction?
- Official GDG assets/guidelines received yet? (placeholder logo until then)

## v1 (Claude, first full build)
- Style: neo-brutalist bento + pixel "campus plaza" map on Home; trading-card style Team
- Click halo: every click cycles blue → red → yellow → green (components/ClickHalo.tsx)
- Dark text on all Google-colour fills for contrast; light + dark themes via data-theme
- Fonts: Space Grotesk + JetBrains Mono (Google Fonts, credited in footer)
- Still open: official logo/assets, your own ideas, gallery view, extra polish
- v1.1: Opening animation (components/Intro.tsx): pure white/black screen by theme, logo drops and bounces, halves slide apart on a Google-colour line, doors open to the site. Halves only translate (no scaling) to respect "do not stretch or distort the logo". Check with organisers before final. Reduced-motion users skip it.
- v1.2: Intro rebuilt: < and > (plain crops of the supplied logo) fly in from the edges and join; click "GOOGLE DEVELOPER GROUPS RVCE" to dive into the gap, then the site settles in. Intro stage uses the logo file's own grey (#f0f0f0) because the supplied file is not transparent; ask organisers for an SVG/transparent PNG.
- v1.2: Team is now a 3D curved carousel (drag, swipe, arrows, dots) with Bio / LinkedIn / GitHub links and sample data (photo null).
- v1.3: Home map replaced by GameCard (components/GameCard.tsx): canvas isometric diorama, Android-robot hero, 7 vertical buildings (data/verticals.ts), NPC bots, drone, fountain, proximity popup with events, leads and /events?tag=… link. Events page reads ?tag=.
- v1.4: Team page redesigned from the reference: hero + derived stats, dark showcase with arc carousel (any list length, filter by Core/vertical, scrubber, optional auto-orbit), detail panel (vibe, building, skills, Bio/LinkedIn/GitHub), CTA. Team data is now the single source for vertical leads (game popups read from it).
- Deliberately NOT copied from the reference: "seats left"/"registered"/attendee counters and signups (brief bans RSVP/interest counters), real company names (alumni strip), the "Perspective 1400px" dev label, stats that disagreed with the carousel (24 vs 7).
- v1.5: Home + Events rebuilt closer to the reference (spotlight + side rail, dark verticals panel with the game, flagship event, search/tabs/sort, speaker banner). Official logo (plain crop, on its own light tile) in nav + footer. Container widened to 88rem. Intro/name now "GOOGLE DEVELOPER GROUPS RVCE".
- Still excluded on purpose: seat/registration counters, "joined by" counts, attendee numbers, WhatsApp/notification signups, calendar-sync (brief bans RSVP/interest counters and tracking).
- v1.6: Light-mode fix (.nb and .chip now set their own text colour; dark panels no longer leak white text onto light surfaces). Nav = Home / Events / Team only. Team carousel: larger image-forward cards (300x440), glass info panel, side arrows, sample SVG portraits in public/team (illustrations, names made up; corner note says so). Page transitions (template.tsx + RouteBar), Google-colour pill stripes in the background (GoogleBackdrop).
- v1.7: Fallback game (components/LostGame.tsx): /lost and not-found.tsx. Every placeholder link (community, join, register, bio/linkedin/github, speaker links) now routes to /lost via Next Link, so the intro does not replay. Game relevance check: it explains the link is not connected yet, offers Return home / Reset, and keeps best score only in the visitor's own browser (no tracking).
- v1.7: Google-colour arrow cursor (CSS data-URI, ringed variant on links/buttons, native text and grab cursors kept) + soft Google-colour trail (CursorTrail, off on touch / reduced motion). Intro: nine simplified app-style tiles float and fly away on click.
- v1.8: Events list is now a tree (components/EventTree.tsx): logo in the middle, four branches (red/green/blue/yellow, matching the logo's tips) grow outward with elbows to each card; closest to the logo = first; hover/focus lights the path back to the logo. Small screens use a single trunk. Team: clicking a carousel card centres it and scrolls to the intro panel below. Fallback game: three-column layout that fits the viewport (title+buttons | board | how-to-play), board height follows the viewport; floating poppable 404 balloons in the side margins (xl+).
- v1.9: Team carousel loops (after the last member comes the first; slider/keys/drag/auto-orbit all wrap). Fallback page now unmistakable: caution-tape banner, huge 404, "This page does not exist", "fallback page" wording, requested path, noindex; game demoted to an optional card and made lighter (DPR cap 1.5, fewer particles, 6 balloons instead of 10). Event branches carry moving dots (SMIL animateMotion; CSS flow on the mobile trunk). Background: click empty space for Google-colour dots + stripe flash (BgDots).
- v2.0: Home game is a still frame until Explore is clicked (loop stops once drawn/settled; restarts on click, resize or theme change). Team carousel draws only nearby cards and batches drag updates per frame. Fallback page: explanatory paragraph and "Requested" line removed (tape, 404 and headline remain). Home headline split into three evenly spaced lines. Background click now only flashes the stripes (dots removed).
