# Anti-copy layer

It raises the cost of scraping and cloning. **It cannot stop it**: a browser needs the code to run it, and the source in this repository is open under its licence.

| Piece | Where |
|---|---|
| AI crawlers asked to stay out | `public/robots.txt`, `X-Robots-Tag` in `public/_headers` |
| Enforced filter (AI bots, empty user agent, tools on pages) | `functions/_middleware.js` |
| Trap link and one-hour block, trap rate limit | `src/components/TrapLink.astro`, same function |
| Obfuscation of our own scripts, production only, no source maps | `scripts/obfuscate.mjs` |

Licence notices and third-party chunks (`vendor-*`) are not obfuscated.

## Checked only on a local emulation (`wrangler pages dev`), never on the real CDN
Before publishing, on the deployed site: `_headers` still applied with the function in front; `CF-Connecting-IP` present; the free plan's daily function quota is enough (static `_routes.json` exclusions do not count).

## Limits
- The blocklist and counters live in one isolate's memory. For real enforcement, add a WAF rate-limiting rule or a KV store.
- A forged browser user agent passes the filter.
- A school shares one address: whoever hits the trap blocks it for an hour.
- Tools such as headless Lighthouse or uptime checks with `curl` get 403 on pages.
- `disableConsoleOutput` silences the console in production.
