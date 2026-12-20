# Public GitHub release — 20 December 2026

GitHub Pages now serves the complete PixelStudy interface at https://hellven73.github.io/pixelstudy/, without a PixelID or shared-password entry gate. `app.html` remains an alias for older bookmarks. Existing browser data is retained; Site-origin progress can be exported/imported using Settings.

AI requests use the existing secure Site backend through `web/config.json`, with CORS limited to the GitHub Pages origin. Provider keys remain on the backend. No new paid infrastructure is required. Original practice, the library and history load without an AI account. Provider quota and prior generation-quality limitations still apply; this release does not claim those are fixed.

PixelOS launches this GitHub URL in its Study window, with standalone opening available. Administration remains restricted on the backend. The optional standalone Cloudflare entry point also uses public CORS but discards untrusted identity headers; administration there requires the server-only management secret.
