# Edge protection & deployment (prepared, not deployed)

Primary target: **Cloudflare Pages (Free plan)** via direct upload (`bzImage` is 8.5 MiB, well under Cloudflare Pages' 25 MiB per-file limit):
```sh
SITE_URL=https://dojo.kagebit.qzz.io npm run build && wrangler pages deploy dist --project-name kagebit-dojo --branch main
```
Optional S3/CloudFront Functions (`viewer-request.js`, `viewer-response.js`) are also included and tested in `test/deploy.test.ts`.

It raises the cost of scraping and cloning. **It cannot stop it**: a browser needs the code to run it, and the
source in this repository is open under its licence.

| File | What it does |
|---|---|
| `../functions/_middleware.js` | Cloudflare Pages Function: 403 for empty or AI-crawler user agents, and for scripts/headless browsers on HTML pages; decoy JSON on `/internal-data-map`; passes `/v86/*` assets through |
| `../public/_headers` | Cloudflare Pages response headers (CSP with `frame-ancestors 'none'`, HSTS, `X-Robots-Tag`, immutable `/_astro/*` and `/v86/*` cache) |
| `viewer-request.js` / `viewer-response.js` | Equivalent CloudFront Functions (optional) |
| `../public/robots.txt` | Asks AI crawlers to stay out and disallows `/internal-data-map` |
| `../scripts/obfuscate.mjs` | Obfuscates our own scripts in production; no source maps. Third-party `vendor-*` chunks and licence notices stay |

## Notes
- Publish the GPL/LGPL source release (`image-b94a03ac`) on GitHub Releases and replace the source-code links in `/third-party/` and `/es/terceros/` before deploying publicly.
- A forged browser user agent passes the filter. Headless Lighthouse and `curl` uptime checks get 403 on HTML pages.
