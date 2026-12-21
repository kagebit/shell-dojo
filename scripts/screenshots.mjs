// Screenshots of the challenge screen at 375 / 768 / 1280 / 1920 px (needs `astro preview` on :4331).
// The desktop ones boot the real guest and run a few commands first, so the terminal shows real output.
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

const base = process.env.BASE_URL ?? 'http://127.0.0.1:4331';
const out = process.env.OUT_DIR ?? 'docs/screenshots';
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/chromium' });

for (const [w, h] of [[375, 812], [768, 1024], [1280, 800], [1920, 1080]]) {
  for (const lang of ['en', 'es']) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.goto(`${base}${lang === 'es' ? '/es/' : '/'}dojo/#02-hidden-files`);
    if (w >= 900) {
      await page.locator('#hint-btn').waitFor({ state: 'visible' });
      await page.waitForFunction(() => !document.getElementById("hint-btn").disabled, null, { timeout: 120_000 });
      const typeLine = async (s) => { await page.locator('.xterm-helper-textarea').focus(); await page.keyboard.type(s, { delay: 10 }); await page.keyboard.press('Enter'); await page.waitForTimeout(600); };
      await typeLine('cd ~/tatami/02');
      await typeLine('ls');
      await typeLine(lang === 'es' ? 'pista' : 'hint');
      await typeLine('ls -a');
      await page.waitForTimeout(800);
    }
    await page.screenshot({ path: `${out}/challenge-${lang}-${w}.png` });
    await page.close();
  }
}
await browser.close();
console.log(`screenshots in ${out}`);
