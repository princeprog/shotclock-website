# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js 16 App Router, React 19, TypeScript and Tailwind CSS 4, chosen by the user ("create a website for this project using next js") in a separate repository, `shotclock-website`. Data comes from the Shotclock API's public endpoints on the server; the browser never calls the API directly.

## Users

Players and their families first, mostly on phones at the gym or at home. Their job: find their league, see the next game (time, court, venue), check results, and see where their team ranks. Fans and local media are a secondary audience browsing results and tables.

The landing page at `/` shows organizers how Shotclock works and lets them explore published leagues. Organizer access is by invitation. **Request access** opens an email to the configured public mailbox. Without a mailbox, **Invitation info** leads to instructions and organizer login.

## Product Purpose

Organizers manage leagues in the Shotclock organizer app. When they publish a league, its schedules, results, standings and team statistics appear here. A parent should be able to find their child's next game and the team's standing within seconds.

## Positioning

Every schedule, score and standing comes directly from the organizer's own Shotclock records and updates the moment a score is saved. Nothing is entered twice.

## Operating Context

- A league appears only after its owner turns on "Show on public website" in the organizer app. Organizer suspension leaves published leagues visible. Archived leagues and organizations and draft or archived seasons stay hidden.
- Each league has a web address (slug) chosen at first publish; seasons keep the address given at creation.
- Divisions split a season; standings, schedules and stats are per division.
- Game times display in the league's time zone when the organizer has set one, otherwise in the visitor's own zone.

## Capabilities and Constraints

- Visitors can search the directory at `/leagues`, browse upcoming games, view season schedules and results, and follow a team on their device. Standings use preliminary games and the organizer app's tiebreakers. Team statistics include playoff results. Forfeits count toward records and are excluded from scoring averages.
- Does not show: player names, ages, rosters or any personal data (many divisions are youth leagues); player statistics (not recorded yet); live game states (Shotclock records only scheduled and final games); league logos or photos (none exist).
- **Log in** always leads to the separate organizer app.

## Brand Commitments

- Shotclock name and ball mark (orange #E67145 rounded square, near-black #181310 linework, cream #FFF5E9 hand).
- Public pages use shadcn/ui, neutral surfaces and Geist typography.
- Standing preference (user, 2026-11-16, repeated twice): a standard website design that is clean and professional. Creativity belongs in details, never in themed costumes (scoreboards, programmes, broadcast graphics or transit maps were declined).
- The landing page adapts Shadcnblocks layouts for a season preview, league search, organizer tools and frequently asked questions. Generic basketball photos stay on the landing page.

## Evidence on Hand

Only real league data from published leagues. No testimonials, customer names, logos or photos exist and none may be invented.

## Product Principles

1. The next game comes first: time, place and opponent before anything else.
2. Publish only what organizers chose to share; never leak personal data.
3. Every number traces to a recorded final score.
4. Phones first: thumb-sized controls, no sideways page scrolling except inside tables.

## Accessibility & Inclusion

WCAG 2.2 AA: text contrast at least 4.5:1, keyboard access, visible focus, and readable tables on narrow screens.
