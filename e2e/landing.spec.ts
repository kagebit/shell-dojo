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
      await expect(page.locator('.hall .lead')).toContainText(`${challenges.length} `);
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

  test(`${path}: the prompt answers hints, says what needs the real Linux and treats input as text`, async ({ page }) => {
    await page.goto(path);
    const cmd = page.locator('#cmd');
    const log = page.locator('#log');
    for (const line of [lang === 'es' ? 'pista' : 'hint', 'ls <img src=x onerror=alert(1)>']) {
      await cmd.fill(line);
      await cmd.press('Enter');
    }
    await expect(log).toContainText(`[Kage] ${challenges[0].hints[0][lang]}`);
    await expect(log).toContainText(lang === 'es' ? 'necesita el Linux de verdad' : 'needs the real Linux');
    await expect(log).toContainText('<img src=x onerror=alert(1)>');
    await expect(log.locator('img')).toHaveCount(0);
    for (let i = 0; i < 8; i++) { await cmd.fill('help'); await cmd.press('Enter'); }
    await expect(log.locator('p')).toHaveCount(6);
    await cmd.fill('clear');
    await cmd.press('Enter');
    await expect(log.locator('p')).toHaveCount(0);
  });

  test(`${path}: cd walks Kage to a mat and the reader over the page; whatever is pressed writes its command`, async ({ page }) => {
    await page.goto(path);
    const cmd = page.locator('#cmd');
    const type = async (line: string) => { await cmd.fill(line); await cmd.press('Enter'); };
    const nine = challenges[8];
    await page.locator('[data-mat="09"]').click();
    await expect(page.locator('#log')).toContainText('cd ~/tatami/09');
    await expect(page.locator('#scroll-title')).toHaveText(nine.title[lang]);
    await expect(page.locator('#start')).toHaveAttribute('href', new RegExp(`dojo/#${nine.id}$`));
    await expect(page.locator('[data-mat][aria-current]')).toHaveText('09');
    await expect(page.locator('#ps')).toHaveText('dojo@dojo:~/tatami/09$');
    await type('cd ../2'); // the paths people really type
    await expect(page.locator('#scroll-title')).toHaveText(challenges[1].title[lang]);
    await type('cd ~/nowhere');
    await expect(page.locator('#log')).toContainText("can't cd to ~/nowhere");
    await type(lang === 'es' ? 'cd ~/niveles' : 'cd ~/levels');
    await expect(page).toHaveURL(/#levels$/);
    await expect(page.locator('#levels-title')).toBeInViewport();
    // from the keyboard a mat runs at once, without the typing
    await page.locator('[data-mat="03"]').focus();
    await page.keyboard.press('Enter');
    expect(await page.locator('#scroll-title').textContent()).toBe(challenges[2].title[lang]);
  });

  test(`${path}: without motion nothing is animated`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    await page.locator('[data-mat="05"]').click();
    await expect(page.locator('#scroll-title')).toHaveText(challenges[4].title[lang]);
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  });

  test(`${path}: every internal link resolves`, async ({ page, request }) => {
    await page.goto(path);
    // The bot trap only exists at the edge (deploy/viewer-request.js).
    const hrefs = await page.locator('a[href^="/"]:not([href="/internal-data-map"])').evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
    expect(hrefs.length).toBeGreaterThan(challenges.length);
    for (const href of new Set(hrefs.map((h) => h.split(/[#?]/)[0]))) expect((await request.get(href)).status(), href).toBe(200);
  });
}

test('on a short window, Kage never ends up under the prompt', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 750 });
  await page.goto('/');
  for (const key of ['09', '17']) { await page.fill('#cmd', `cd ~/tatami/${key}`); await page.press('#cmd', 'Enter'); }
  await expect.poll(() => page.evaluate(() => document.querySelector('[data-mat="17"]')!.getBoundingClientRect().bottom <= document.getElementById('dock')!.getBoundingClientRect().top)).toBe(true);
});
