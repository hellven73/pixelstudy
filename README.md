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

The public transport tests cover standalone and embedded entry, fixed backend routing, scoped CORS, forbidden origins/headers and preservation of admin restrictions. Historical password/session tests remain regression tests for the unused legacy access module; that module is not in the production entry path.

## Deployment

The existing Pages workflow builds `pages-dist` and publishes the full application. `web/config.json` already points to the existing secure backend. `PIXELSTUDY_API_URL` can override that origin during a Pages build. It is an HTTPS origin, not a secret. Provider keys and administration credentials remain server-side.

No additional backend setup or paid service is needed for this release. The deployed Site backend permits requests from `https://hellven73.github.io`, rejects other cross-origin callers and protects administration independently of public access. Limits and provider availability still apply.

For an optional future standalone Cloudflare deployment, use `wrangler.jsonc` and its `worker/cloudflare.js` entry. Configure a free D1 database and provider secrets there. Public requests need no shared password or PixelID token. Identity headers are discarded in this standalone entry; use `AI_ADMIN_TOKEN` only from a trusted server-side tool for administration. Do not expose it in frontend files. The old PixelID/password portal source remains unshipped historical code.

See [HOSTING-STATUS.md](HOSTING-STATUS.md) for current configuration and verification limits.
