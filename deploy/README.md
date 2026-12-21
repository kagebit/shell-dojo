# Edge protection (prepared, not deployed)

Assumes the static build on S3 behind CloudFront (flat-rate Free plan), as in the other kagebit webs.
Nothing here has run on AWS; `test/deploy.test.ts` calls the two functions with fake events.

It raises the cost of scraping and cloning. **It cannot stop it**: a browser needs the code to run it, and the
source in this repository is open under its licence.

| File | What it does |
|---|---|
| `viewer-request.js` (viewer request) | 403 for empty or AI-crawler user agents, and for scripts and headless browsers on pages; decoy JSON on `/internal-data-map`; `index.html` for folders |
| `viewer-response.js` (viewer response) | The security headers of `public/_headers` (CSP included), `X-Robots-Tag` and cache headers |
| `../public/robots.txt` | Asks AI crawlers to stay out |
| `../scripts/obfuscate.mjs` | Obfuscates our own scripts in production; no source maps. Third-party chunks and licence notices stay |

## Limits on the Free plan
From the plan's feature table (read 2026-12-21,
https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/flat-rate-pricing-plan.html):

- CloudFront Functions are included; custom response headers policies are not, hence `viewer-response.js`.
- Access logs and KeyValueStore are not included: the trap only serves fake data, it neither logs nor blocks.
- IP rate limiting is included (5 WAF rules in total): turn on one rate-limit rule.
- A forged browser user agent passes the filter. Headless Lighthouse and `curl` uptime checks get 403 on pages.
- `_headers` is not read by CloudFront (the tests still take the CSP from it).

## Before and after deploying
Build with `SITE_URL=https://DOMAIN` so canonical links and social images are absolute.

Point the 403/404 error response at `/404.html` (S3 answers 403 for a missing file); whether the Free plan
allows it is not confirmed. Then check: `curl -sI -A Mozilla https://DOMAIN/` shows `X-Robots-Tag`;
`curl -o /dev/null -w '%{http_code}' -A '' https://DOMAIN/` and `-A python-requests/2.31` print `403`; the dojo boots.
