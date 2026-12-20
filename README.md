# PixelStudy

The full public app runs at https://hellven73.github.io/pixelstudy/ and opens inside PixelOS. No PixelID sign-in or shared access password is required. The existing server backend handles AI requests and keeps provider keys private.

## Implemented

- Existing practice, reading library, book questions, tutor, themes, motion preferences and progress tools are retained.
- GitHub Pages serves the actual application directly. Older `app.html` links also open it.
- Browser-local progress uses the existing `pixelstudy-v1` key. Earlier account-scoped data is retained; use export/import to move progress from another origin or account namespace.
- AI transport uses `web/config.json` and CORS scoped to the GitHub Pages origin. Administration remains restricted. The static frontend contains no provider or administration secrets.
- The existing provider quota and question-quality limitations still apply; this hosting/integration update does not certify fresh AI generation.

## Checks

`npm ci --ignore-scripts`

`npm test`

`npm run build:pages`

`npm run check:backend`

The new API and transport tests cover missing/forged identity, account isolation, session hashing/expiry/revocation, password rotation, rate limiting, trusted-header handling and origin checks. Local Wrangler migrations also exercise the real D1 schema.

## Deployment

Connect **the existing** `hellven73/pixelstudy` repository to a Worker in Cloudflare Workers Builds. Do not create or clone a duplicate GitHub repository. Keep Workers and D1 on the free tier; do not enable paid billing.

The Worker configuration supports automatic provisioning of the `DB` D1 binding. The deploy command is `npm run deploy` and applies D1 migrations after provisioning. The Worker fails closed while secrets or database setup are missing.

Configure these **runtime secrets** in Cloudflare, never in public frontend files:

- `PIXELSTUDY_ACCESS_PASSWORD`
- `GEMINI_API_KEY`
- `GROQ_API_KEY`

Optional: `AI_ADMIN_EMAIL` enables the existing AI management panel for that verified PixelID email. The existing per-minute, concurrency and daily AI limits remain active. Free-tier provider/Worker quotas can still cause temporary unavailability.

After deployment, put the public Worker origin (HTTPS, no path) in `web/config.json` as `apiURL`, or set the GitHub Actions variable `PIXELSTUDY_API_URL`. The Pages workflow builds and deploys the full frontend automatically. The only public app address remains GitHub Pages.

An alternative manual backend workflow is included, but requires account-scoped Cloudflare credentials in GitHub Actions secrets. No credentials are included in this repository.

## Current configuration status

The code and local checks are complete. A Cloudflare account sign-in, runtime provider keys and the resulting public Worker URL are still required to activate the backend. Until the URL is configured, the lock screen reports that setup is incomplete and does not unlock or forward users elsewhere. Existing secret values from the previous host cannot be read back or copied by this migration.
