// The front page on the built site, under the production CSP. No guest needed: it never loads the emulator.
import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { parse } from 'yaml';

const csp = /Content-Security-Policy: (.+)/.exec(readFileSync('public/_headers', 'utf8'))![1];
test.beforeEach(async ({ page }) => {
  await page.route('**/*', async (route) => {
    if (route.request().resourceType() !== 'document') return route.continue();
    const res = await route.fetch();
    await route.fulfill({ response: res, headers: { ...res.headers(), 'content-security-policy': csp } });
  });
});

const challenges = readdirSync('challenges').filter((f) => f.endsWith('.yaml')).sort()
  .map((f) => parse(readFileSync(`challenges/${f}`, 'utf8')) as { id: string; level: number; title: Record<string, string>; hints: Record<string, string>[] });
const perLevel = [1, 2, 3, 4].map((n) => challenges.filter((c) => c.level === n).length);

for (const [lang, path] of [['en', '/'], ['es', '/es/']] as const) {
  for (const viewport of [{ width: 1280, height: 800 }, { width: 375, height: 812 }]) {
    test(`${path} at ${viewport.width}px: real counts, no axe violations, no errors, no sideways scroll, no emulator`, async ({ page }) => {
      const errors: string[] = [];
      const requests: string[] = [];
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('request', (r) => requests.push(r.url()));
      await page.setViewportSize(viewport);
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page.locator('.term .lead')).toContainText(`${challenges.length} `);
      await expect(page.locator('.level a[data-id]')).toHaveCount(challenges.length);
      expect(await page.locator('.belt-bar .count').allInnerTexts()).toEqual(perLevel.map((n) => (lang === 'en' ? `0 of ${n} solved` : `0 de ${n} superados`)));
      // every FAQ answer open, so axe reads them too
      await page.locator('details').evaluateAll((all) => all.forEach((d) => ((d as HTMLDetailsElement).open = true)));
      const axe = await new AxeBuilder({ page }).analyze();
      expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
      expect(requests.filter((u) => u.includes('/v86/'))).toEqual([]);
      expect(errors).toEqual([]);
    });
  }

  test(`${path}: the belts show the stored progress and the page writes nothing`, async ({ page }) => {
    const ids = [challenges[0].id, challenges[1].id, challenges.at(-1)!.id];
    const stored = JSON.stringify({ version: 1, solved: Object.fromEntries([...ids, '99-gone'].map((id) => [id, '2026-12-05T00:00:00Z'])), hints: {} });
    await page.addInitScript((value) => localStorage.setItem('shell-dojo:progress', value), stored);
    await page.goto(path);
    await expect(page.locator('#solved-total')).toHaveText('3');
    await expect(page.locator('[data-solved="1"]')).toHaveText('2');
    await expect(page.locator('[data-solved="4"]')).toHaveText('1');
    await expect(page.locator('.notches i.on')).toHaveCount(3);
    await expect(page.locator('.level .done:visible')).toHaveCount(3);
    await expect(page.locator('#resume')).toBeVisible();
    const axe = await new AxeBuilder({ page }).include('.belts').include('#levels').analyze();
    expect(axe.violations.map((v) => v.id)).toEqual([]);
    expect(await page.evaluate(() => ({ ...localStorage }))).toEqual({ 'shell-dojo:progress': stored });
  });

  test(`${path}: old challenge links still open their challenge in the dojo`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 }); // narrow: the dojo does not boot the guest
    await page.goto(`${path}#02-hidden-files`);
    await expect(page).toHaveURL(new RegExp(`${path}dojo/#02-hidden-files$`));
    await expect(page.locator('#title')).toHaveText(challenges[1].title[lang]);
    await page.goto(`${path}#levels`);
    await expect(page.locator('#levels-title')).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`${path}#levels$`));
    await page.locator('#start').click();
    await expect(page).toHaveURL(new RegExp(`${path}dojo/#${challenges[0].id}$`));
  });

  test(`${path}: the hero preview answers hints, says what needs the real Linux and treats input as text`, async ({ page }) => {
    await page.goto(path);
    const cmd = page.locator('#cmd');
    const log = page.locator('#log');
    for (const line of [lang === 'es' ? 'pista' : 'hint', 'ls <img src=x onerror=alert(1)>']) {
      await cmd.fill(line);
      await cmd.press('Enter');
    }
    await expect(log).toContainText(`[Kage] ${challenges[0].hints[1][lang]}`);
    await expect(log).toContainText(lang === 'es' ? 'necesita el Linux de verdad' : 'needs the real Linux');
    await expect(log).toContainText('<img src=x onerror=alert(1)>');
    await expect(log.locator('img')).toHaveCount(0);
    for (let i = 0; i < 8; i++) { await cmd.fill('help'); await cmd.press('Enter'); }
    await expect(log.locator('p')).toHaveCount(6);
    await cmd.fill('clear');
    await cmd.press('Enter');
    await expect(log.locator('p')).toHaveCount(0);
  });

  test(`${path}: every internal link resolves`, async ({ page, request }) => {
    await page.goto(path);
    // The bot trap only exists at the edge (deploy/viewer-request.js).
    const hrefs = await page.locator('a[href^="/"]:not([href="/internal-data-map"])').evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
    expect(hrefs.length).toBeGreaterThan(challenges.length);
    for (const href of new Set(hrefs.map((h) => h.split(/[#?]/)[0]))) expect((await request.get(href)).status(), href).toBe(200);
  });
}
