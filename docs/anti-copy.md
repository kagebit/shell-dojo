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

## On CloudFront (flat-rate Free plan)

The host chosen on 2026-12-21 is AWS with CloudFront's Free plan (paused). Everything above was written for Cloudflare Pages. Nothing here was tried on AWS; plan limits are from the AWS docs read that day ([flat-rate plans](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/flat-rate-pricing-plan.html), [function restrictions](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/cloudfront-function-restrictions.html)).

| Piece | As written | Way to get it |
|---|---|---|
| `_headers` (CSP, `X-Frame-Options`, `X-Robots-Tag`, cache) | **Ignored.** Custom response header rules are not in Free | A CloudFront Function on viewer response; cache headers as S3 object metadata |
| `functions/_middleware.js`, `_routes.json` | **Do not run** | See the next rows |
| User-agent filter | Lost | A CloudFront Function on viewer request (included in Free), rewritten |
| Trap, one-hour IP block | **Lost.** No shared state: KeyValueStore is not in Free | No equivalent on Free |
| Trap rate limit | Lost | WAF IP-based rate limiting (included, 5-minute window, for the whole site) |
| Trap log | Lost; access logs and WAF logs are not in Free | None on Free |
| `CF-Connecting-IP` | Cloudflare only | `event.viewer.ip` in a CloudFront Function |
| `robots.txt`, obfuscation, no source maps | Work the same | |

Lambda@Edge could do more, but it is billed outside the Free plan.

**Before publishing on AWS**
- **Privacy pages (EN/ES):** the "anti-scraping filter" paragraph says the host logs the address and blocks it for an hour. On CloudFront that would be false: remove or rewrite it.
- `/folder/` addresses need a rewrite to `index.html` if the origin is a private S3 bucket (CloudFront Function).
- The 404 page needs a custom error response (S3 answers 403 for a missing file). Whether Free allows it was not confirmed.
- **shell-dojo only:** its pages carry no CSP of their own, so without the headers function the site has no CSP at all.
