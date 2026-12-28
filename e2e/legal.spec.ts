// Policy pages and the shared footer (src/kit): every page in both languages, on the built site, under the
// production CSP (astro preview ignores public/_headers, so the test adds it, as challenge.spec.ts does).
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { LEGAL_PAGES, legalPath, otherLang } from '../src/kit/legal';

const csp = /Content-Security-Policy: (.+)/.exec(readFileSync('public/_headers', 'utf8'))![1];
test.beforeEach(async ({ page }) => {
  await page.route('**/*', async (route) => {
    if (route.request().resourceType() !== 'document') return route.continue();
    const res = await route.fetch();
    await route.fulfill({ response: res, headers: { ...res.headers(), 'content-security-policy': csp } });
  });
});

const paths = (['en', 'es'] as const).flatMap((lang) => LEGAL_PAGES.map((p) => ({ lang, page: p, path: legalPath(lang, p) })));

for (const { lang, page, path } of paths) {
  test(`${path}: no serious accessibility violations, no console errors under the production CSP`, async ({ page: tab }) => {
    const errors: string[] = [];
    tab.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    tab.on('pageerror', (e) => errors.push(e.message));
    await tab.goto(path);
    await expect(tab.locator('html')).toHaveAttribute('lang', lang);
    await expect(tab.locator('main h1')).toHaveCount(1);
    await expect(tab.locator('main footer')).toHaveCount(0);
    const [, alt] = otherLang(lang, page);
    await expect(tab.locator(`main a[href="${alt}"]`)).toHaveCount(1);
    const results = await new AxeBuilder({ page: tab }).analyze();
    const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

for (const home of ['/', '/es/', '/dojo/', '/es/dojo/']) {
  test(`footer on ${home}: four columns, internal links resolve, external ones only to kagebit sites`, async ({ page, request }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(home);
    const footer = page.locator('footer.kit-foot');
    await expect(footer.locator('nav > div')).toHaveCount(4);
    const axe = await new AxeBuilder({ page }).include('footer.kit-foot').analyze();
    expect(axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id)).toEqual([]);
    const hrefs = await footer.locator('a').evaluateAll((as) => as.map((a) => a.getAttribute('href') ?? ''));
    for (const href of hrefs) {
      if (/^https?:/.test(href)) expect(href, href).toMatch(/^https:\/\/kagebit-(kage|city|os)\.pages\.dev/);
      else expect((await request.get(href.split('#')[0])).status(), href).toBe(200);
    }
  });
}

test('the old licence URLs are gone', async ({ request }) => {
  for (const old of ['/licenses/', '/es/licencias/']) expect((await request.get(old)).status(), old).toBe(404);
});
