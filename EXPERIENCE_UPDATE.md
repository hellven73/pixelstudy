# PixelStudy navigation, appearance and allowance update

6 December 2026

The default automatic model order is now GPT-OSS 20B, then GPT-OSS 120B. An explicitly selected model remains respected. Server-side keys, optional Puter, answer checks, library data and the existing Site audience are preserved.

## Free allowance: what changed and what did not

Groq currently documents the same base limits for both GPT-OSS models: 30 requests/minute, 1,000 requests/day, 8,000 tokens/minute and 200,000 tokens/day. Account-specific limits may differ. A model switch does **not** create a larger hard quota. Older claims about a 500,000-token Llama 8B free allowance were not supported by the current official model/rate-limit pages, so that model was not enabled on the supplied key.

Implemented savings and recovery:

- Prefer the smaller GPT-OSS model automatically; retain fallback and independent maths/thinking answer review.
- Bound repeated book-reference context to 6,000 characters total, with compact option reasons and a bounded recent-stem list.
- Include ten recent tutor messages instead of twenty.
- Put stable schema instructions ahead of variable study context to make provider prefix caching possible. Cache hits are provider-dependent, not guaranteed.
- Respect the provider's actual `retry-after` value instead of forcing every cooldown to last at least one minute. A two-second cooldown can now recover after two seconds.
- Account for actual returned usage even when an output fails validation. Exclude reported cached input from the local estimated reservation budget.
- Expose sanitized remaining-token/request headers and cached-token counters in diagnostics, including zero balances.

No paid model, account upgrade or additional AI provider was activated. The current allowance is still shared and bounded; no measured claim of “unlimited tokens” or a multiple of the old generation capacity is made.

Official references: https://console.groq.com/docs/rate-limits and https://console.groq.com/docs/models

## Navigation and appearance

- Four primary desktop destinations, with all existing sections in a grouped navigation dialog.
- Mobile bottom navigation for Practice, Library, Tutor and More.
- Searchable quick switch with Ctrl/Command K, arrow keys, Enter and Escape. Search understands aliases such as history, saved papers and colours.
- Violet, Ocean, Mint, Rose, Amber and Monochrome palettes; light, dark and system appearance.
- Persisted colour choices, Smooth/Subtle/Off motion, and an optional fine-pointer cursor halo with small button movement.
- Native pointer remains visible. Effects are decorative, do not intercept clicks, and disable for coarse pointers/reduced-motion preferences.
- Existing page spacing, components, branding and study workflows retained. No new runtime dependency.

Files: `dist/experience.js`, `dist/style.css`, `dist/app.js`, `dist/index.html`, `dist/direct-book-quiz.js`, `worker/index.js`, `tests/backend.test.js`, `scripts/dev.mjs`, `package.json`, and rebuilt Worker output.

## Verification

56 automated checks pass, including model order, response-prefix layout, zero-balance diagnostics and recovery after a short cooldown. Controlled provider tests are not live load benchmarks.

Browser checks passed for desktop settings, keyboard search/navigation, all-sections navigation, persisted Ocean/dark colours after reload, the 390px mobile dock/menu, and disabling animations/cursor effects. The preview serves interface files only and does not simulate AI responses. Existing educational accuracy limitations from the earlier implementation report remain applicable.
