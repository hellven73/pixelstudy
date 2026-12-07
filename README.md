# PixelStudy

The OS launches https://hellven73.github.io/pixelstudy/. The GitHub Pages gateway contains no link or redirect to retired hosting.

The existing educational frontend, Gemini/Groq question engines, account/progress code and server access gate remain in this repository. A standalone secure backend is still required before the GitHub edition can unlock. The gateway reports this explicitly. See HOSTING-STATUS.md.

Required server configuration for that backend: `PIXELSTUDY_ACCESS_PASSWORD`, `GEMINI_API_KEY`, `GROQ_API_KEY` and persistent session/rate-limit storage. Never place these values in public frontend code. GitHub Pages cannot run the protected backend, and no browser-only password check has been substituted.

Run `npm test` to verify the preserved learning and server logic. Do not publish `dist/` directly as a protected static application.
