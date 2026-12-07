# PixelStudy

Existing educational app source, Gemini/Groq backend and server access gate. The GitHub Pages deployment is a public gateway only. Protected functionality is served by the existing Sites Worker, preserving its D1 database, user authentication and environment secrets.

Backend: https://pixelstudy-william.heapedankle2.chatgpt.site/

`PIXELSTUDY_ACCESS_PASSWORD` is required server-side. Existing `GEMINI_API_KEY`, `GROQ_API_KEY`, admin secrets and `DB` binding are retained. Sessions use opaque 256-bit cookies with HttpOnly, Secure and SameSite=Lax, server-side hashed session records and seven-day expiry. Login permits five attempts per IP per 15-minute bucket. All assets and API routes require the session. Lock revokes the session.

Run `npm test`. Build the Worker using `node scripts/build-worker.mjs`; publication requires the original Sites project bindings. Do not publish `dist/` directly to static hosting as the protected application.
