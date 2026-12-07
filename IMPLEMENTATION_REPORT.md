# PixelStudy AI engine upgrade — 6 December 2026

**Superseded by [GEMINI_IMPLEMENTATION_REPORT.md](GEMINI_IMPLEMENTATION_REPORT.md).** The measurements below are historical, not current Gemini certification.

**Later update:** the default order is now GPT-OSS 20B → 120B, with navigation, colour and motion improvements. See [EXPERIENCE_UPDATE.md](EXPERIENCE_UPDATE.md). Historical benchmarks below describe the earlier engine order.

The Groq engine replacement is deployed to the existing private PixelStudy Site. **Full educational and performance acceptance is incomplete.** Live testing exposed incorrect model answers, uncertain book details and provider limits. These results must not be described as a fully verified, unlimited educational service.

## Models and backend

- Default: `openai/gpt-oss-120b`; automatic fallback: `openai/gpt-oss-20b`.
- Both identifiers were verified against Groq documentation and the authenticated live Groq model-list endpoint.
- The existing Site now serves a Cloudflare Worker and the preserved static interface. No additional paid hosting, subscription or dependency was activated.
- All AI features use the central `provider.chat` adapter and `/api/ai`. Puter remains an explicitly selected alternative; its SDK loads on demand and existing sign-in sessions are reused.
- Learners need no Groq account, key or Puter account for the default provider. The existing ChatGPT Site access policy remains owner-private.
- JSON-object responses are validated against the requested schema on the server and against question rules in the client. Invalid responses fall back to the other Groq model. Reasoning traces and raw provider errors are not returned.
- `/api/book-source` relays only allowlisted Wikipedia, Gutendex and Gutenberg paths, with timeouts, bounded downloads, no redirects and short-lived caching. It never forwards the Groq key.

## Changes

| Files | Purpose |
| --- | --- |
| `.openai/hosting.json`, `dist/.openai/hosting.json` | Preserve Site identity; deploy the Worker instead of static-only hosting |
| `worker/index.js` | Secure Groq requests, verified model availability, fallback, schema checks, cache, deduplication, best-effort limits, sanitized diagnostics, book-source relay |
| `scripts/build-worker.mjs`, `dist/server/index.js` | Build the Worker with preserved static assets and shared answer checks |
| `dist/ai-service.js` | Central same-origin backend transport and automatic book-source transport |
| `dist/app.js`, `dist/index.html` | Route existing features through Groq, optional lazy Puter, AI settings/diagnostics, incremental paper saves, preserved UI and browser data |
| `dist/direct-book-quiz.js`, `dist/book-tools.js` | Five-question batches, any positive book-quiz count, recovery using automatic references, four choices, option reasons, saved partial batches and no excerpt requirement |
| `dist/book-context.js` | Compact cited opening-chapter notes for Eragon, The Hobbit and Philosopher’s Stone; limited known-spoiler rejection; option-reason normalization |
| `dist/reading-engine.js` | Concurrent independent groups, exact passage evidence checks, chapter context, preserved partial groups and no retry storms after provider unavailability |
| `dist/answer-checks.js`, `dist/learning.js` | Deterministic checks of explicit numeric equalities, in addition to existing answer validation |
| `tests/backend.test.js`, `tests/answer-checks.test.js`, existing test updates | Fallback, validation, cache isolation, request deduplication, source security, cancellation, spoilers and arithmetic regressions |
| `scripts/live-groq-acceptance.mjs`, `scripts/live-subject-check.mjs`, `scripts/check-live-status.mjs`, `reports/` | Reproducible real-backend checks; credentials accepted only through stdin; clearly labelled failed results |
| `.env.example` | Environment variable names only; no credentials |

The existing `pixelstudy-v1` browser storage, library, completion checkbox, reading progress, accounts/access, notes, history, vocabulary, marking, exports and design are retained. Browser history is still device-local; cloud synchronization was not introduced.

## Generation and reliability

Book quizzes start without asking for an excerpt, summary or ebook upload. Automatic sources are fetched concurrently; if knowledge is unavailable, source lookup can recover the request. If reliable information remains unavailable, the interface reports that honestly and offers clearly labelled alternative practice. It does not claim alternative questions concern the selected book.

Successful question batches become available progressively and survive later failures. Untimed reading practice can start after a complete group; timed reading papers start only after completion. Partial papers are excluded from timed-exam selection. Ordinary reading generation no longer requires a second model call for every group. Maths and thinking retain independent answer review and use at least balanced reasoning because live low-reasoning results were unreliable.

Additional checks reject known contradictory answer rationalisations, invalid answer indexes, duplicated stems, missing option explanations, mismatched passage evidence, out-of-range chapter labels and selected known spoilers. Explicit numeric equalities are checked without executing text. These are safeguards, not a proof that all generated content is correct.

## Actual live measurements

These are single observed runs against the deployed Site, including network/dispatch latency. They are not statistical benchmarks. Raw reports contain failed test output and are not approved question banks.

| Test | Observed result | End-to-end time |
| --- | --- | --- |
| Eragon, chapters 1–3, five questions | Five structurally valid questions; manual review found ambiguous choices and unsupported intent; prompt subsequently tightened | 11.400 s; Groq reported 3.523 s processing |
| Philosopher’s Stone, chapters 1–5, ten questions | Five saved; remaining batch unavailable | 13.129 s; first batch 9.064 s |
| The Hobbit, chapters 1–3, twenty questions | Ten saved; remaining batches unavailable | 15.112 s; first batch 9.164 s |
| Completed Alice’s Adventures in Wonderland, thirty questions | No accepted questions; model reported insufficient reliable details | 5.394 s |
| Less popular book: The Bunyip of Berkeley’s Creek, five questions | No accepted questions; reliable details unavailable | 5.437 s |
| Forty-question unfamiliar Selective reading paper | No accepted group; provider unavailable after three requests | 10.089 s |
| Maths, five questions, low reasoning | Structural checks passed; manual arithmetic checks failed | 12.844 s |
| Thinking skills, five questions, low reasoning | Structural checks passed; manual answer checks failed | 10.417 s |
| Maths, balanced reasoning, earlier experimental run | Five calculations manually checked correct; some difficulty unsuitable for ordinary upper-primary practice; prompt subsequently restricted | 9.847 s, before independent model review |
| Final maths generation plus independent model review | Reviewer incorrectly approved one division error; manual review rejected the batch. The subsequently added deterministic guard rejects that error | 13.581 s; generation 12.369 s, review 1.211 s |

No equivalent before/after Puter baseline was captured. A percentage speed improvement cannot honestly be claimed. Ordinary reading requests per group were reduced from two to one; a failed forty-question run dropped from 23 requests in an early retry loop to three after halt-on-unavailability changes. Those runs are not controlled latency comparisons. The requested timing targets are **not demonstrated**.

## Testing

- **54 automated checks pass** after the final arithmetic safeguard. Provider failure, rate-limit and simultaneous-user isolation tests use controlled transport fixtures; they are not live load benchmarks.
- Real Groq model availability and real generation were tested through the owner-authorized deployed endpoint. No production mock AI or placeholder questions were added.
- Desktop and 390 px mobile-frame UI were inspected, including the chapter modal, four-choice flow, completion checkbox and absence of excerpt fields. This is not certification on physical devices.
- A full authenticated browser generation-to-marking-to-reload workflow and real simultaneous student sessions remain unverified. The deployed browser session showed the private sign-in gate; a later local live-backend preview connection failed. Access policy was not weakened to bypass this.
- Source/build scanning found no Groq key in frontend assets, scripts or reports. The key is configured as a hosted server secret.

## Environment and deployment

Required server secret: `GROQ_API_KEY` (already configured in Sites). Optional server variable: `AI_DAILY_TOKEN_BUDGET` (default 160000 estimated tokens per isolate/day). Never put a real key in `.env.example`, browser storage, source or build output.

To redeploy through the existing Site workflow:

1. Obtain source access for this existing Site and open its repository.
2. Run `npm test` and `node scripts/build-worker.mjs`.
3. Package and push the exact source commit with the Sites source helper; include `dist/server/index.js` and `dist/.openai/hosting.json`.
4. Save/deploy that exact commit and archive with the native private deployment tool. Retain the current audience and hosted secret.
5. Confirm terminal deployment success and rerun live checks. Live check scripts accept owner service access through stdin only; never embed it in command arguments or files.

## Remaining limits

- Educational accuracy and spoiler prevention are not certified across arbitrary books. Curated chapter notes cover only the listed opening ranges; other books depend on lawful retrieved sources and model knowledge. Edition numbering may differ.
- The free Groq allowance is shared. Large papers and simultaneous users can exceed it. No third verified free provider is configured. Saved papers and built-in practice remain available, but relevant cached AI material is not guaranteed for every request.
- Server cache, deduplication, cooldowns, diagnostics and budget controls are in isolate memory. They reset and do not constitute a durable global quota across all Worker instances. Public-scale fair-use protection needs durable storage and live load validation before expanding access.
- The application does not activate paid plans. It cannot determine the billing configuration of an owner-supplied Groq account; API requests alone cannot establish an unconditional zero-cost guarantee for a key whose owner later enables paid billing.
- Groq question responses are currently buffered and validated per group, then displayed progressively. This is not token-by-token streaming. Puter streaming remains optional.
- Direct book quizzes support any positive safe-integer count through batches; the existing general paper UI retains its 100-question total limit.
- Stem deduplication is not full semantic duplicate detection. Checks and model review can still miss ambiguous literary interpretations and mathematical errors outside the supported numeric equality checks.

The secure engine migration and safeguards are implemented. The broader claim of consistently accurate, under-target, completely free generation for every book and user remains unaccepted on the evidence above.
