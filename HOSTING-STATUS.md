# Standalone hosting status

The full GitHub Pages frontend and Cloudflare API implementation are now present. The previous gateway is no longer used by the Pages workflow.

Local tests, frontend packaging, API bundling and D1 migration checks are available through the package scripts. Backend publication and live AI verification remain blocked until Cloudflare account access and runtime secrets are supplied. `web/config.json` must then contain the resulting public Worker origin.

No service-role key, provider secret or access password is shipped in the public frontend. No retired hosting URL is used.
