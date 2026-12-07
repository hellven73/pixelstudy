# Standalone hosting status

The OS points only to `https://hellven73.github.io/pixelstudy/`. The Pages gateway no longer links or redirects to the former host.

The full frontend, question engines, account/progress code and server implementation remain in this repository. A secure standalone backend is still required for the shared-password gate and Gemini/Groq API requests. GitHub Pages cannot host that server. No client-side password or API secret has been substituted. Until that backend is configured, the gateway states that setup is incomplete and does not send visitors elsewhere.
