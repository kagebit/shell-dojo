// kagebit brand B · Sello (manual: _hq/design/marca-nueva): logo as SVG, the two brand typefaces served from this
// site, the icon set, and no violet outside pulse. Runs against the production build. Copied from _hq/kit/brand.
import { expect, test } from '@playwright/test';

const PAGES = ['/', '/es/'];
const SEAL = { light: 'rgb(200, 16, 46)', dark: 'rgb(255, 59, 92)' };
// cream paper is never used; the old palette's violets (--kg-kage, --kg-kage-ink, --kg-kage-soft) only in pulse
const VIOLET_OK = process.env.BRAND_VIOLET === 'ok';
const BANNED = ['rgb(244, 239, 230)', ...(VIOLET_OK ? [] : ['rgb(124, 92, 255)', 'rgb(91, 61, 240)', 'rgb(169, 155, 255)'])];
// minimum widths on screen (manual §04); the symbol stands in for the horizontal logo where the name does not fit
const MIN = { 'logo-horizontal': 96, 'logo-symbol': 16, 'logo-wordmark': 72 } as const;

for (const path of PAGES) {
  test(`${path}: the header logo is the brand SVG, big enough; the footer has the wordmark`, async ({ page }) => {
    await page.goto(path);
    const logo = page.locator('header svg.logo:visible').first();
    await expect(logo).toHaveAttribute('aria-label', 'kagebit');
    const kind = (await logo.getAttribute('class'))!.split(' ').find((c) => c in MIN) as keyof typeof MIN;
    expect(['logo-horizontal', 'logo-symbol']).toContain(kind);
    expect((await logo.boundingBox())!.width).toBeGreaterThanOrEqual(MIN[kind]);
    expect(Object.values(SEAL)).toContain(await logo.locator('.seal').evaluate((e) => getComputedStyle(e).fill));
    const word = page.locator('svg.logo-wordmark');
    await expect(word).toHaveCount(1);
    expect((await word.boundingBox())!.width).toBeGreaterThanOrEqual(MIN['logo-wordmark']);
  });

  test(`${path}: Hanken Grotesk and JetBrains Mono only, from this site; no cream (no violet outside pulse); no outside request`, async ({ page, baseURL }) => {
    const outside: string[] = [];
    page.on('request', (r) => { if (!r.url().startsWith(baseURL!) && !/^(data|blob):/.test(r.url())) outside.push(r.url()); });
    await page.goto(path);
    const r = await page.evaluate(async ([banned, skip]) => {
      await document.fonts.ready;
      const used = new Set<string>();
      const bad: string[] = [];
      for (const e of document.querySelectorAll('body *')) {
        if (e.closest('svg.kage, svg.logo, canvas')) continue; // Kage's own colours live in his SVG; the logo has its own test
        if (skip && e.closest(skip)) continue; // a colour that is content, named by the site (BRAND_SKIP)
        const s = getComputedStyle(e);
        const family = s.fontFamily.split(',')[0].replace(/["']/g, '').trim();
        if (family) used.add(family); // <source>, <track> and the like are not rendered: no family
        for (const c of [s.color, s.backgroundColor, s.borderTopColor, s.outlineColor]) if (banned.includes(c)) bad.push(`${e.tagName}.${e.getAttribute('class') ?? ''} ${c}`);
      }
      return { fonts: [...used].sort(), faces: [...new Set([...document.fonts].map((f) => f.family.replace(/"/g, '')))].sort(), bad };
    }, [BANNED, process.env.BRAND_SKIP ?? ''] as const);
    expect(r.faces).toEqual(['Hanken Grotesk', 'JetBrains Mono']);
    for (const f of r.fonts) expect(['Hanken Grotesk', 'JetBrains Mono']).toContain(f);
    expect(r.bad).toEqual([]);
    expect(outside).toEqual([]);
  });
}

test('favicon, avatar and social image are the brand files and are linked', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('link[rel="icon"][type="image/svg+xml"]')).toHaveAttribute('href', '/favicon.svg');
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute('href', '/apple-touch-icon.png');
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', '/social.png');
  for (const url of ['/favicon.svg', '/favicon.ico', '/favicon-32.png', '/apple-touch-icon.png', '/icon-512.png', '/avatar.svg', '/social.png', '/licenses/hanken-grotesk-OFL.txt', '/licenses/jetbrains-mono-OFL.txt'])
    expect((await request.get(url)).status(), url).toBe(200);
});
