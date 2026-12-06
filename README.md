# King Bible

Mobile-first React + Vite Bible reading checklist, styled with Tailwind CSS and shadcn/ui. The design follows the supplied warm sunrise reference, with bottom navigation on phones and a sidebar on tablets and desktops.

## Run locally

Requires Node.js 24+ and Git (King Auth installs from its SDK branch).

```sh
npm ci
npm run dev
```

Open http://localhost:5173. Run `npm test` for reading-plan checks and `npm run build` for the production build. `npm run preview` serves the build.

## Routes and deployment

The app uses React Router with `/plan`, `/bible`, `/bible/:book/:chapter`, `/progress`, and `/settings`. For example, `/bible/john/3` opens John 3. Direct links remain gated by King Auth and resume after sign-in. Browser back/forward updates the current page. Unknown pages and invalid chapters show a not-found view.

The frontend deploys to GitHub Pages through `.github/workflows/web.yml`, following the King Music/Kingflix deployment pattern. Production uses `VITE_BASE_PATH=/king-bible/`; a generated `404.html` restores clean deep links on Pages. On another static host, rewrite non-asset routes to `index.html`.

`.github/workflows/api.yml` deploys the Worker and applies D1 migrations when repository variable `API_DEPLOY_ENABLED=true`. Before enabling it, configure the database ID in `api/wrangler.jsonc`, repository secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`, and repository variable `VITE_API_URL`. With no API URL configured, the signed-in frontend saves progress on the device.

## Features

- Choose Canonical or Chronological beside the 1-, 2-, or 3-year duration and start date in Settings. Each combination covers all 66 books and 1,189 chapters exactly once. Changing order or duration preserves checked chapters and recalculates completed days. A day completes when all its chapters are checked. Existing saves default to Canonical.
- Chronological uses approximate historical-era order based on [Bible Gateway’s guide](https://www.biblegateway.com/learn/bible-101/bible-study-tips/read-bible-chronological-order/), keeping whole chapters intact. It is not a verse-by-verse Gospel harmony; undated books have debated placements. The chapter ranges are maintained in `src/lib/chronology.js`.
- The Plan home page includes the logo and King Auth profile menu (as used by Kingflix), a daily KJV verse, a Monday–Sunday calendar with week navigation, and the selected day's chapters. Dates follow the start date in Settings. The daily verse comes from [Midvash curated KJV feed](https://api.midvash.com/v1/votd?language=en&version=kjv), cached on the device for the UTC date. It refreshes at midnight UTC (checked each minute and on focus), and retries after reconnecting. The full Bible reader uses static KJV data from thiagobodruk/bible.
- Real year and testament progress, next unread day, and chapter navigation. Partial chapter progress is retained locally and by the updated API; deploy the updated Worker to enable chapter-level cloud saves.
- The Bible reader offers KJV, NKJV, ESV, NLT and NIV from the pinned thiagobodruk/bible dataset in `public/bible`, split into static book files. The selected translation is saved on the device and restored across chapters, pages and app restarts. Each translation has independent book caching. Publisher attribution and dataset provenance are included. All translations display verified verse labels, preserving omitted numbers and combined ranges. Omitted verses have an info button opening a bottom drawer with a labeled KJV comparison and published source link. NLT Numbers 1-2 table extraction errors are repaired; numbering sources are recorded in `public/bible/numbering-audit.json`. The curated daily verse remains KJV from Midvash.
- King Auth sign-in is required before any app screen or reading progress mounts. Accounts are created by the owner; the gate includes email verification and emailed-code password recovery, without a registration option. The top-right profile menu opens account management in a modal with password/email changes, session controls and sign-out. The Settings page contains app preferences and reading-plan controls.
- Local progress separated by account UUID, exportable JSON backups, and optional authenticated cloud saves.
- All app text uses shadcn Typeset (`src/typeset.css`) with a shared app preset in `src/typography.css`. Settings offers Standard, Large, and Extra large text sizes; the choice persists on this device and applies to navigation, content, and account forms.
- Settings also includes Light/Dark themes and Primary, Secondary, and Tertiary color pickers, with live previews and a color reset. Appearance preferences persist on this device and apply to the sign-in view as well as the app.

## Cloud saves: Kingflix pattern

Production frontend: https://jacobuid.github.io/king-bible/ . API: https://king-bible-api.jacobuid-king-videos.workers.dev . The Worker uses the same Cloudflare account as the sister apps and a separate `king-bible` D1 database. Deployment credentials are stored in GitHub Actions secrets; they are not part of the source.

Inspected the sister repo `../king-videos` (Kingflix), particularly its API auth verifier, D1 progress queries and King Auth migration documentation. This app follows its Cloudflare Worker + D1 pattern, keyed by the centrally verified King Auth account UUID. It uses its own `king-bible` database and does not access Kingflix viewing data or media storage. No B2 bucket is needed for checklist data.

For a separate installation (the production database is already configured):

1. Run `npx wrangler d1 create <new-database-name>` and put the returned database name and ID into `api/wrangler.jsonc`.
2. Set `WEB_ORIGINS` in that file to a comma-separated list of exact frontend origins, including `http://localhost:5173` for development.
3. Run `npx wrangler d1 migrations apply king-bible --local --config api/wrangler.jsonc`, then `npm run dev:api`.
4. Copy `.env.example` to `.env.local`, set `VITE_API_URL=http://localhost:8787`, and restart Vite.
5. For production, apply migrations with `--remote`, run `npm run deploy:api`, and build the frontend with `VITE_API_URL` set to the returned Worker URL. Deploy `dist/` to your static host.

Every API request verifies the bearer credential with King Auth and requires a verified email. The server derives the database owner from that verified session, never from a client-supplied ID. Responses are private/no-store and CORS is limited to configured frontend origins. Auth service failures deny access.

Without `VITE_API_URL`, sign-in is still required but progress is browser-local. Cloud initialization must succeed before editing account data when an API is configured; failed saves retain the device copy for retry. Concurrent devices use last successful write wins. Export progress for a portable backup. The browser gate controls the app UI; static assets remain public, while private cloud data is authorized by the Worker on every request.

The shadcn component sources live in `src/components/ui`; configuration is in `components.json`. Add components with `npx shadcn@latest add <component>`.

Reading awards are recorded when the final unread chapter completes the selected plan. Gold = one year, silver = two years, bronze = three years. The completion year determines the badge date range (for example, the 2026 three-year award reads 2024-2026). Award history remains after unchecking chapters or changing plan order/duration, and syncs with the progress payload. Existing saves without award history remain valid; historical completion dates are not inferred. The artwork sets cover 2026 through 2030, with a generic award icon for later years until dated artwork is added.

## Remembered sign-in and API authentication

The King Auth sign-in form offers remembered sessions for up to three years.
The SDK owns browser credential storage. Apps check the session at startup, not
on every focus event. Normal API calls obtain cached short-lived access passes
with `getAccessToken()`; the SDK renews them on demand without resubmitting a
password. API backends verify signatures locally and reuse their signing-key caches.
Explicit password-confirmation flows remain centrally verified.

Access passes last at most 30 minutes and never outlive the remembered session.
Revocation may therefore take up to 30 minutes to reach an API. Logout clears the
current browser credential; expiry, revocation, or cleared browser storage can
require another sign-in. Renewal does not extend the fixed three-year deadline.
Keep frontend and backend token modes aligned when deploying. No opaque-session
fallback is allowed for normal API requests.

Current GitHub Pages / workers.dev URLs retain SDK-managed browser storage.
Moving long-term credentials to HttpOnly cookies requires a same-site hosting
change and is not part of this rollout.
