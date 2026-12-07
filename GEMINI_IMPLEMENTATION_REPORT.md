# PixelStudy Gemini upgrade — 6 December 2026

Implemented in the existing private Site. Owner-only access, branding, accounts and browser learning data (`pixelstudy-v1`) are preserved. This deployment is scoped to a private adult workspace. **Full generation acceptance has not passed.** Model discovery succeeds, but live Gemini generation has returned service errors/timeouts, and larger reading runs have failed evidence checks or exhausted fallback availability. No unlimited or guaranteed-speed claim is made.

## Architecture and models

The existing Site Worker serves the interface and a central same-origin `/api/ai` endpoint. Official Google REST `v1beta/models/{model}:generateContent` runs only server-side. Model catalog discovery confirms `gemini-3.8-flash`, `gemini-3.5-flash-lite`, `openai/gpt-oss-120b` and `openai/gpt-oss-20b`. Google's current pricing documents list both selected Gemini models with free-tier input/output. Actual project quota and billing state are not exposed by model discovery. No billing was enabled by this work.

Ordinary/lightweight requests prefer Flash-Lite; reading, exams, maths, thinking and independent answer reviews prefer Flash. Automatic fallback uses Groq 120B then 20B. Owner-selected supported models can take priority; providers can be disabled. A finite bank of original reading questions is available as an explicitly labelled alternative when suitable. It cannot substitute for unknown chapter facts or arbitrary large papers. Puter remains optional.

Provider rate limits, daily quota exhaustion, service errors, invalid output and timeouts are handled separately. Daily quotas stop retries until the documented Pacific reset; service errors/timeouts pause the model for five minutes. Independent work runs at concurrency two. Requests are deduplicated within a Worker instance. Completed groups survive cancellation, interruption and failed groups. Previously running jobs can resume after connectivity returns; explicit cancellation remains cancelled. Timed papers wait for completion; untimed practice can start with one complete group.

D1 stores owner-scoped checked question responses, seven-day cache entries, settings, provider cooldowns, daily aggregate usage and shared rate/budget counters. It does not store tutor conversation text in this question cache. Student progress/history continue in the existing browser store, not cross-device D1 sync. Request deduplication is per Worker instance, not a globally locked job queue.

## Security and cost controls

Keys stay in hosted secret environment variables and are sent only in provider authentication headers. No frontend key, local storage key, prompt or raw upstream error is exposed. Site authentication remains required; API routes reject cross-origin requests. Inputs, schemas, size, model identifiers, answer indices/options, duplicate stems and arithmetic consistency are checked. Reading evidence must occur in its passage before server caching and again on client acceptance. Checks do not prove all literary facts or answer correctness.

Administrative controls require signed owner identity or a server-only management secret. The browser never receives that secret. Diagnostics contain aggregate durations/tokens/cache/failures and sanitized failure categories. Model quotas are shown only when provider headers expose them; unavailable quota information is labelled unknown. Local shared reservations cap AI traffic independently of provider limits. Provider APIs themselves do not offer this app a reliable proof that an externally configured account has no paid billing; the app never enables or upgrades billing.

## Main files

| Files | Change |
| --- | --- |
| `worker/providers.js` | Official Gemini/Groq transport, routing, reasoning budgets, token metadata, cooldown classification |
| `worker/storage.js`, `db/schema.sql`, `drizzle/` | Persistent D1 cache, settings, usage, cooldowns and atomic limits |
| `worker/index.js` | Central authenticated API, administration, validation, deduplication, fallback and original bank |
| `.openai/hosting.json`, `scripts/db-generate.mjs`, `scripts/build-worker.mjs`, `dist/server/index.js` | Native Site D1 binding, migration packaging and built Worker |
| `dist/ai-service.js`, `dist/ai-admin.js` | Shared transport, recovery, real-sample ETA, owner AI management |
| `dist/app.js`, `dist/subject-engine.js` | Settings migration, progressive maths/thinking generation, independent answer reviews, saved batches and resume |
| `dist/reading-engine.js`, `dist/direct-book-quiz.js`, `dist/book-context.js` | Reading recovery, scope checks and source labelling |
| `tests/gemini.test.js`, `tests/storage.test.js`, `tests/subject-engine.test.js` | Provider, quota, actual SQLite storage and batch regressions |
| `.env.example`, `scripts/live-*.mjs`, `reports/` | Configuration template and actual deployed evidence |

Earlier navigation, six colour palettes, motion preferences, cursor effects, personal book library, already-read checkbox and chapter/count controls remain intact. Cursor effects respect reduced motion and touch devices. No unrelated design rebuild or new paid dependency was introduced.

## Configuration and deployment

Required secrets: `GEMINI_API_KEY`; `GROQ_API_KEY` for Groq fallback; `AI_ADMIN_USER_ID` for owner management. `AI_ADMIN_EMAIL` supports signed owner email identification. `AI_ADMIN_TOKEN` is an optional server-only diagnostic credential. Plain settings: `PRIVATE_ADULT_WORKSPACE=true`; optional `AI_DAILY_TOKEN_BUDGET` (default 1,000,000 conservative shared reservations per Sydney day, not a provider quota).

These values are configured in the native Site environment; never copy values into `.env.example`, git or frontend code. The existing key values were not committed. D1 binding `DB` is provisioned by the Site hosting manifest. `npm run db:generate` produces the initial immutable migration; future schema changes require new versioned migrations. `npm test` checks the source, and `node scripts/build-worker.mjs` builds preserved static assets and the Worker. Publish the pushed source and matching packaged build through native Sites deployment, preserving owner-only sharing. Existing D1 data survives version publication.

## Validation and measured performance

72 automated checks pass, including real SQLite migration/persistence queries, cache owner isolation, exact counts, mathematical contradiction rejection, provider fallback/rate limits, daily reset, authorization, cancellation and completed-batch recovery. Tests use fixtures only in the test suite; production never serves fixture AI responses.

Live D1 reports `persistentStorage: true`; owner administration and aggregate usage are verified. Catalog access with the configured Gemini key succeeds. Generation with Gemini is **not verified successful**: diagnostics show HTTP 503 UNAVAILABLE and timeouts, without authentication/schema/location error flags. Groq fallback returned real generated material. The existing provider quotas also produced HTTP 429 during volume tests.

The initial five-question run returned zero accepted questions in 58.894 seconds (2,929 known tokens), revealing an undersized-response cache bug. Enforced exact counts fixed that defect. The subsequent run accepted five in 22.969 seconds with one validation retry and 5,371 reported tokens. Cache-backed first groups arrived around one second on larger runs, but those papers remained partial. This is not a controlled speed comparison: provider state, retries, cache and accepted workload differ.

| Requested | Accepted | First usable group | Total run | Reported tokens | Result before final evidence-cache fix |
| --- | --- | --- | --- | --- | --- |
| 5 | 5 | 22.968 s | 22.969 s | 5,371 | Complete via Groq |
| 10 | 5 | 1.129 s | 27.905 s | 4,990 | Partial; evidence mismatch |
| 20 | 10 | 1.073 s | 22.858 s | 12,412 | Partial; evidence mismatch |
| 40 | 10 | 1.049 s | 25.739 s | 11,297 | Partial; evidence mismatch/provider unavailable |

Raw reports: `reports/gemini-initial-failed.json`, `reports/volume-{5,10,20,40}.json`, `reports/volume-status.json`. Total tokens include provider-reported usage; failed requests that expose no usage cannot be counted reliably. A successful HTTP response alone is not an accepted group. Final evidence-cache correction rejects invalid passage evidence on the server and when retrieving historical entries, preventing repeated reuse of those bad responses. Final live results are recorded separately below.

## Remaining limitations

- Requested 5/10/20/40 speed targets and full educational acceptance are not achieved. Free quotas and provider availability remain binding limits.
- JSON/schema/answer checks and an independent reading/book/maths/thinking model review reduce faults; they do not guarantee factual correctness or rigorous proof of mathematical solutions. Human review remains appropriate.
- Spoiler checks and curated opening-chapter notes cover limited cases; arbitrary book/edition chapter mappings cannot be certified. Unknown books return a clear unavailable/labelled alternative state without asking the reader for excerpts or inventing facts.
- No universal chapter-summary crawler or licensed ebook catalogue was added. Existing lawful reference retrieval and model knowledge remain bounded.
- Backend generation uses complete structured batch responses. Groups appear progressively; token streaming through the Gemini backend is not implemented. Optional Puter tutor streaming remains.
- Mobile/desktop interface checks preserve navigation, palettes and settings. The actual signed-in production admin interface was not browser-tested; its deployed API was tested with server-only owner authorization. Local preview correctly reports hosted administration unavailable.
- Comprehensive fresh book, completed/obscure book, maths, thinking and multi-user production acceptance remains incomplete. Mock rate-limit/model-failure and concurrent queue tests are explicitly automated tests, not live multi-user load certification.
- No idle background generation was enabled by default, avoiding unexpected use of limited free quota.

## Final validation correction

The next live run with server evidence checks produced partial groups, but manual inspection caught a substantive wrong answer: a narrative-feature question selected “Descriptive list” rather than “Dialogue”. Its other distractors were also too easy for the requested standard. These groups passed structural/evidence checks but **failed educational quality acceptance**. They must not be described as validated factual material or a performance success.

As a result, new production reading papers and direct book quizzes now require an independent answer review before publication, like maths/thinking. Negative reviews repair only the affected group; failed reviews cannot publish it. Previously cached local reading groups must carry the new reviewed flag to bypass this review. Existing saved historical papers are retained, not retroactively certified. This additional call costs tokens and latency; measured speed targets remain unmet. Automatic model review is still fallible and is not human certification.

The rerun before that mandatory-review change is saved as `reports/quality-{5,10,20,40}.json`; counts there are structural acceptance only. No fresh end-to-end educational acceptance claim is made for the new review gate.

Final deployed review-gated reading test: **5 requested, 0 published, 33.944 seconds, 6,625 reported tokens**. Two independent-review failures caused group repair attempts; the next attempt encountered unavailable free providers. The rejected groups were not published. Evidence is in `reports/reviewed-5.json`. Gemini still had no successful generation in these live checks. This is a verified rejection/recovery path, **not a successful generation benchmark**. Further repeated quota-consuming attempts were stopped rather than treating unavailable free service as success.

Final code also explicitly enables the same independent review gate in the production direct-book-quiz call. Its end-to-end live acceptance remains unverified. The final update preserves the current private audience and hosted environment revision 4.

Official references checked during implementation: [Gemini pricing](https://ai.google.dev/gemini-api/docs/pricing), [model catalogue](https://ai.google.dev/gemini-api/docs/models), [REST generateContent](https://ai.google.dev/api/generate-content), [rate limits](https://ai.google.dev/gemini-api/docs/rate-limits), and [API terms](https://ai.google.dev/gemini-api/terms). Free eligibility does not mean unlimited requests; unpaid service data-use terms also apply.
