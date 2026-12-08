# scrob-ui

Web interface for the scrob music scrobbling server.

## Features

- Login with username/password authentication
- View recent scrobbles
- Browse top artists and tracks
- Token-based session management with localStorage persistence
- Responsive layout with clean purple gradient theme

## Prerequisites

- Node.js 22 (via Nix shell)
- Running scrob server (see [../scrob](../scrob))

## Development Setup

### With Nix (Recommended)

```bash
# Enter development environment
nix-shell

# Install dependencies
npm install

# Start dev server
npm run dev
```

### Without Nix

Ensure you have Node.js 22+ installed:

```bash
# Install dependencies
npm install

# Start dev server
npm run dev
```

The UI will be available at `http://localhost:5173`.

## Configuration

The UI connects to the scrob server at `http://localhost:3000` by default. To
use a different API URL, create a `.env` file:

```bash
VITE_API_URL=http://your-server:3000
```

## Usage

1. Start the scrob server (see server README)
2. Start the UI dev server with `npm run dev`
3. Visit `http://localhost:5173`
4. Login with your credentials
5. Browse your scrobbles and stats

## Production Build

```bash
npm run build
```

Built files will be in the `dist/` directory. Serve them with any static file
server.

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for deployment instructions including:
- Docker deployment (recommended)
- Combined full-stack docker-compose
- Static file deployment to nginx/Apache
- Production setup with HTTPS

Quick Docker start:
```bash
docker-compose up -d
```

## Tech Stack

- Svelte 5
- Vite 7
- Vanilla CSS (no frameworks)

## Project Structure

```
src/
├── App.svelte           - Main app component with auth routing
├── lib/
│   ├── Login.svelte     - Login form component
│   ├── RecentScrobbles.svelte  - Recent listens view
│   ├── TopStats.svelte  - Top artists/tracks view
│   ├── auth.js          - Authentication store
│   ├── api.js           - API client
│   └── utils.js         - Utility functions
└── main.js              - App entry point
```

## License

MIT OR Apache-2.0

## Scrobservations (annual Rewind)

After signing in, open **Scrobservations** to see your listening from January 1 through
today (UTC). It runs only when you open that tab or retry a failed request;
there is no background polling or report request on the Recent/Stats views.
Reopening the tab fetches a fresh recap.

The recap includes play counts, artists, distinct tracks, active days,
recorded minutes, top artists/tracks/albums, and an activity chart with an
accessible table. Missing durations are disclosed. The layout supports small
screens and both existing themes. Your report is private unless you explicitly enable its public link.

Deploy the backend's authenticated `/report?start=YYYY-MM-DD&end=YYYY-MM-DD`
endpoint alongside this UI. The API accepts any inclusive UTC date range;
`yearToDate()` selects the annual range for this screen. No date picker is
needed in the annual rewind experience.

Run `npm test` for date-range and chart aggregation tests, and `npm run build`
for the production build.

For the browser smoke test, start `npm run dev` on port 5173 and an isolated
Chromium with remote debugging on port 9337, then run
`node tests/browser-smoke.mjs`. This uses synthetic responses and verifies
on-demand requests, the annual range, mobile overflow, retries, empty states,
and logout. Screenshots are written to `/tmp/scrob-rewind-*.png`.

Rewind also highlights your longest consecutive-day listening streak and
busiest day, and ranks artists by distinct days listened. Repeat plays on a
single day count once for that artist's day total. Days use UTC, streaks stay
within the report range, and tied streaks/busiest days show the earliest one.

The story cards add **Long time no see**, **One-day obsession**, **New regular**,
**Deep dive**, and **Always coming back**, plus a **Monthly eras** timeline.
Comebacks need a gap of 30 calendar days and at least three earlier plays;
new regulars need two listening days and no earlier recorded plays. The page
explains these rules and hides stories without qualifying history. Historical
lookbacks are account-specific; they never claim knowledge of listening that
wasn't recorded in Scrob. Everything still loads through the one report request.

### Public snapshots

The **Public link** switch is off by default, independently of profile privacy.
Enabling it saves the typed report already loaded in the browser. Anyone with
its unguessable `/scrobservations/<token>` URL can read that saved snapshot without an
account. The public page uses the same presentation as the private report,
without owner controls or account identity.

**Refresh snapshot** explicitly fetches one updated private report and replaces
that year's shared snapshot, keeping the URL. Public visits never aggregate
listening history or schedule jobs. There is no polling or AI processing.
Switching off deletes the snapshot; re-enabling creates a new URL. Previously
saved copies cannot be recalled. Share links should be treated as bearer secrets.

Deploy backend migration `004_rewind_shares.sql` with the UI. Configure the SPA
host to serve `index.html` for `/scrobservations/*` (as for public profile deep links).
The API returns `Cache-Control: no-store` for sharing routes; reverse proxies
must honor it. Shared pages suppress indexing and referrers. No external fonts,
analytics, or other runtime services are added.

Browser verification: enable sharing, copy/open the URL without authentication,
verify that only `/rewind-shares/public/<token>` is requested, explicitly refresh,
then disable sharing and reload the public page to verify it is unavailable.
At 320px/360px and desktop widths, check both themes and keyboard access.

The signed-in page is `/scrobservations/`, including after login or reload.
Shared links use `/scrobservations/<token>`; the old `/rewind/` route is removed.
