# Shotclock website

The Shotclock website has an organizer landing page at `/` and a directory of published leagues at `/leagues`. Fans can browse schedules, results, standings, statistics and team pages without an account. Organizers publish leagues in the organizer app under Leagues → Website settings.

## Spectator scoreboard

The live game page links to `/scoreboard/[gameId]?public=1` for published games. An organizer can also pair a private screen with a one-use link or QR code. The same-origin gateway at `/api/scoreboard/[game]` exchanges the code and scopes an HttpOnly cookie to that game for twelve hours. Keep credentials out of logs and caches. The scoreboard stream contains only display information.

Set `SHOTCLOCK_API_URL` to the API origin. Set the organizer's `NEXT_PUBLIC_WEBSITE_URL` to this site's HTTPS origin before building the organizer app. Allow unbuffered streams and use a hostname reachable from the display device.

## Organizer access

- Set `ORGANIZER_APP_URL` to the organizer app's HTTP(S) origin. **Log in** opens its `/login` page. If the setting is blank, the website reads the legacy `ADMIN_APP_URL` for compatibility. Never point either setting at the admin portal.
- The example uses port 3000. A missing or rejected origin falls back to `http://localhost:3100`. Use a bare origin without credentials, paths, queries or fragments. Hostnames containing an `admin`, `superadmin` or `super-admin` label are rejected.
- Set `ACCESS_REQUEST_EMAIL` to a single public mailbox to enable **Request access**. The link opens the visitor's email app using `mailto:`. The website sends no email and creates no accounts.
- Leave the mailbox blank to show **Invitation info** instead. It links to `/#organizer-access`, where organizers can read invitation instructions and log in.

Organizer suspension does not change public league visibility. The public API hides archived organizations, leagues and seasons.

## Run locally

1. Start the API (`../shotclock-api`, `pnpm start:dev`) with `PUBLIC_SITE_KEY`, `WEBSITE_REVALIDATE_URL` (this site's `/api/revalidate`) and `WEBSITE_REVALIDATE_SECRET` set.
2. Copy `.env.example` to `.env.local` and use the same key and secret as the API.
3. `pnpm install`, then `pnpm dev` (port 3102).

## How data stays fresh

Pages fetch the API on the server and cache responses for up to five minutes with the tags `directory` and `league:<slug>`. After an organizer changes a published league, the API posts those tags to `/api/revalidate` with the shared secret, and the next visit loads fresh data. If the call fails, the five-minute limit still applies. Game pages are never cached: a live game streams through `/api/live/[game]`, which forwards the API's Server-Sent Events with the site key.

## Checks

`pnpm lint`, `pnpm test` and `pnpm build`.
