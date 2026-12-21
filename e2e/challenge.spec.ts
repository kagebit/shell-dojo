import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { LEVEL4 } from '../test/level4';

// astro preview ignores public/_headers, so the tests add the production CSP to every HTML page themselves.
const csp = /Content-Security-Policy: (.+)/.exec(readFileSync('public/_headers', 'utf8'))![1];
test.beforeEach(async ({ page }) => {
  await page.route('**/*', async (route) => {
    if (route.request().resourceType() !== 'document') return route.continue();
    const res = await route.fetch();
    await route.fulfill({ response: res, headers: { ...res.headers(), 'content-security-policy': csp } });
  });
});

// Types into xterm.js the way a student does: focus the terminal and press keys.
async function type(page: Page, text: string) {
  await page.locator('.xterm-helper-textarea').focus();
  await page.keyboard.type(text, { delay: 15 });
  await page.keyboard.press('Enter');
}

const terminalText = (page: Page) => page.locator('.xterm-rows').innerText();

test.describe('desktop', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('challenge 1 from boot to solved, in Spanish', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

    await page.goto('/es/dojo/');
    await expect(page.locator('#title')).toHaveText('Primeros pasos en el tatami');
    await expect(page.locator('#hint-btn')).toBeEnabled({ timeout: 180_000 }); // boot + setup READY
    await expect.poll(() => terminalText(page), { timeout: 30_000 }).toContain('dojo@dojo:~$');

    await type(page, 'pista');
    await expect.poll(() => terminalText(page)).toContain('[Kage] Primero entra en la carpeta');
    await expect(page.locator('#dots span.on')).toHaveCount(1);

    await type(page, 'cd ~/tatami/01 && cat scroll.txt');
    await expect.poll(() => terminalText(page)).toContain('DOJO{first_steps_on_the_tatami}');

    await type(page, 'echo ¿ñandú?');
    await expect.poll(() => terminalText(page)).toContain('\n¿ñandú?');

    await type(page, 'explica ls -a');
    await expect.poll(() => terminalText(page)).toContain('-a: muestra también los archivos ocultos');

    await type(page, 'flag DOJO{wrong}');
    await expect.poll(() => terminalText(page)).toContain('Esa no es');
    await expect(page.locator('#solved')).toBeHidden();

    await type(page, 'flag DOJO{first_steps_on_the_tatami}');
    await expect(page.locator('#solved')).toBeVisible();
    await expect(page.locator('#concept')).toContainText('cd cambia de carpeta');

    // Progress survives a reload (localStorage).
    const stored = await page.evaluate(() => localStorage.getItem('shell-dojo:progress'));
    expect(stored).toContain('01-first-steps');

    await page.locator('#next-btn').click();
    await expect(page.locator('#title')).toHaveText('Lo que no se ve');
    await expect(page).toHaveURL(/#02-hidden-files$/);

    const axe = await new AxeBuilder({ page }).exclude('.xterm').analyze();
    const serious = axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(serious, JSON.stringify(serious, null, 2)).toEqual([]);
    expect(errors).toEqual([]);
  });
});

test.describe('guest hardening', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('the student cannot become root and dojod runs once', async ({ page }) => {
    await page.goto('/dojo/');
    await expect(page.locator('#hint-btn')).toBeEnabled({ timeout: 180_000 });
    await type(page, 'su -c id root');
    await expect.poll(() => terminalText(page)).toContain('su: must be suid');
    await type(page, 'ls -l /bin/busybox');
    await expect.poll(() => terminalText(page)).toMatch(/-rwxr-xr-x\s.*\/bin\/busybox/);
    await type(page, 'ps | grep -c "[d]ojod"');
    // One dojod = 2 processes: the main loop and its forwarder subshell. A duplicated dojod would show 4.
    await expect.poll(() => terminalText(page)).toMatch(/grep -c "\[d\]ojod"\s*\n2\s*\n/);
    expect(await terminalText(page)).not.toContain('uid=0(root)');
    // The control channel still answers after the hardening (ids on requests).
    await type(page, 'hint');
    await expect.poll(() => terminalText(page)).toContain('[Kage] Move into the folder first');
  });

  test('setups run as the student: a symlink planted in ~/tatami cannot reach /etc', async ({ page }) => {
    await page.goto('/dojo/');
    await expect(page.locator('#hint-btn')).toBeEnabled({ timeout: 180_000 });
    await type(page, 'rm -rf ~/tatami && ln -s /etc ~/tatami && clear');
    await page.locator('#restart-btn').click(); // re-runs setup 01 through the link
    await expect(page.locator('#hint-btn')).toBeEnabled({ timeout: 30_000 });
    // DO""NE: the typed line must not satisfy the wait, only the output
    await type(page, 'clear; ls -l /etc/passwd; ls /etc/01; echo DO""NE');
    await expect.poll(() => terminalText(page)).toMatch(/^DONE\s*$/m);
    const text = await terminalText(page);
    expect(text).toMatch(/root\s+root\s.*\/etc\/passwd/);
    expect(text).toMatch(/\/etc\/01.*No such file or directory/);
  });

  test("processes a setup leaves running do not hold dojod's control port", async ({ page }) => {
    await page.goto('/dojo/#11-hidden-ninja');
    await expect(page.locator('#hint-btn')).toBeEnabled({ timeout: 180_000 });
    await type(page, 'clear; ls -l /proc/$(cat ~/tatami/.procs)/fd; echo DO""NE');
    await expect.poll(() => terminalText(page)).toMatch(/^DONE\s*$/m);
    const text = await terminalText(page);
    expect(text).toContain('/dev/null');
    expect(text).not.toContain('ttyS1');
  });
});

test.describe('all challenges', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  // The reference solution of each challenge, as a beginner would type it after the third hint.
  const solutions = [
    'flag $(grep DOJO ~/tatami/01/scroll.txt)',
    'flag $(cat ~/tatami/02/.shadow)',
    'flag $(cat $(find ~/tatami/03 -name stone.txt))',
    'flag $(grep DOJO ~/tatami/04/haystack.txt)',
    'chmod u+r ~/tatami/05/scroll.txt && flag $(cat ~/tatami/05/scroll.txt)',
    "flag DOJO{$(sort ~/tatami/06/chants.txt | uniq -c | sort -n | tail -1 | awk '{print $2}')}",
    'flag $(zcat ~/tatami/07/scroll.gz | tail -1)',
    'cd ~/tatami/08 && flag $(cat ./-scroll.txt)',
    'flag DOJO{$(grep ,black, ~/tatami/09/ledger.csv | cut -d, -f3)}',
    "flag $(tr 'A-Za-z' 'N-ZA-Mn-za-m' < ~/tatami/10/scroll.txt | tail -1)",
    'flag $(ps | grep -o "DOJO{[a-z_]*}" | head -1)',
    'flag $(sh ~/tatami/12/jobs/sweep.sh)',
    "kill $(ps | grep '[.]drum.sh' | awk '{print $1}') && sleep 2 && flag $(cat ~/tatami/13/receipt.txt)",
    'flag $(timeout 5 telnet 127.0.0.1 4545 2>/dev/null | grep -o "DOJO{[a-z_]*}")',
    `kill $(fuser 8080/tcp 2>/dev/null) && sleep 3 && flag $(timeout 5 telnet 127.0.0.1 8080 2>/dev/null | grep -o "DOJO{[a-z_]*}")`,
    ...Object.values(LEVEL4).map((l) => `flag $(${l.good})`),
  ];

  // The wrong moves in the real guest: the port challenges (the host has no inetd) and all of level 4.
  const wrongMoves: Record<string, string[]> = {
    '14-open-doors': ['flag $(timeout 5 telnet 127.0.0.1 2323 2>/dev/null | grep -o "DOJO{[a-z_]*}")', 'flag $(grep -r -o "DOJO{[a-z_]*}" ~/tatami/14)'],
    // before the old copy is stopped, 8080 answers "Busy"
    '15-busy-port': ['flag $(timeout 5 telnet 127.0.0.1 8080 2>/dev/null | grep -o "DOJO{[a-z_]*}")', 'flag $(grep -r -o "DOJO{[a-z_]*}" ~/tatami/15)'],
  };
  const goodFor: Record<string, string> = { '14-open-doors': solutions[13], '15-busy-port': solutions[14] };
  for (const [id, l] of Object.entries(LEVEL4)) {
    wrongMoves[id] = l.bad.map((cmd) => `flag $(${cmd})`);
    goodFor[id] = `flag $(${l.good})`;
  }
  for (const [id, moves] of Object.entries(wrongMoves)) {
    test(`${id}: the wrong moves get no accepted flag; after Restart the services come back and it can be solved`, async ({ page }) => {
      await page.goto(`/dojo/#${id}`);
      await expect(page.locator('#hint-btn')).toBeEnabled({ timeout: 180_000 });
      if (id in LEVEL4) {
        await expect(page.locator('#level-label')).toHaveText('Level 4 · Black belt');
        await expect(page.locator('#belt')).toHaveAttribute('data-level', '4');
      }
      for (const cmd of moves) {
        await type(page, 'clear');
        await type(page, cmd);
        await expect.poll(() => terminalText(page), { message: cmd, timeout: 15_000 }).toMatch(/\[Kage\] Not that one|Type the flag after the command/);
        expect(await terminalText(page)).not.toContain('[Kage] Correct.');
      }
      // Restart re-runs the setup over its own running services: the ports must be freed and taken again.
      await page.locator('#restart-btn').click();
      await expect(page.locator('#hint-btn')).toBeEnabled({ timeout: 60_000 });
      await type(page, 'clear');
      await type(page, goodFor[id]);
      await expect.poll(() => terminalText(page), { message: goodFor[id], timeout: 20_000 }).toContain('[Kage] Correct.');
    });
  }

  test('every challenge can be solved, and restarting keeps the shell usable', async ({ page }) => {
    await page.goto('/dojo/');
    await expect(page.locator('#hint-btn')).toBeEnabled({ timeout: 180_000 });
    for (const [i, cmd] of solutions.entries()) {
      if (i > 0) {
        await page.locator('#next-top').click();
        await expect(page.locator('#hint-btn')).toBeEnabled({ timeout: 30_000 }); // SETUP round trip (READY)
      }
      await type(page, 'clear');
      await type(page, cmd);
      await expect.poll(() => terminalText(page), { message: cmd, timeout: 15_000 }).toContain('[Kage] Correct.');
    }
    // Restart while standing inside the challenge folder: the folder is emptied, not replaced.
    await type(page, 'cd ~/tatami/05 && clear');
    await page.locator('#restart-btn').click();
    await expect(page.locator('#hint-btn')).toBeEnabled({ timeout: 30_000 });
    await type(page, 'ls');
    await expect.poll(() => terminalText(page)).toMatch(/\$ ls\s*\nscroll\.txt/);
  });
});

test.describe('mobile', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test('shows "Best on desktop" and does not boot the emulator', async ({ page }) => {
    const requests: string[] = [];
    page.on('request', (r) => requests.push(r.url()));
    await page.goto('/dojo/');
    await expect(page.locator('#desktop-note')).toBeVisible();
    await expect(page.locator('#desktop-note h2')).toHaveText('Best on desktop');
    await expect(page.locator('#story')).toBeVisible();
    await page.waitForTimeout(1500);
    expect(requests.some((u) => u.endsWith('/v86/bzImage'))).toBe(false);
    const axe = await new AxeBuilder({ page }).analyze();
    const serious = axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(serious, JSON.stringify(serious, null, 2)).toEqual([]);
  });
});

test.describe('teacher mode', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('the builder makes a class link and the dojo shows only that set, in both languages', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto('/es/profes/');
    await expect(page.locator('#set-copy')).toBeDisabled();
    await expect(page.locator('#set-open')).toBeHidden();
    for (const id of ['16-restless-night', '02-hidden-files']) await page.locator(`input[value="${id}"]`).check();
    await expect(page.locator('#set-status')).toHaveText('Retos en el set: 2');
    const link = await page.locator('#set-link').inputValue();
    expect(link).toMatch(/\/es\/dojo\/\?set=2,16$/);
    const axe = await new AxeBuilder({ page }).analyze();
    expect(axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id)).toEqual([]);

    await page.goto(link);
    await expect(page.locator('#set-text')).toHaveText('Set de clase: 2 retos.');
    await expect(page.locator('#counter')).toHaveText('Reto 1 de 2');
    await expect(page.locator('#title')).toHaveText('Lo que no se ve');
    await expect(page.locator('#hint-btn')).toBeEnabled({ timeout: 180_000 });
    await type(page, 'flag $(cat ~/tatami/02/.shadow)');
    await expect(page.locator('#solved')).toBeVisible();
    await page.locator('#next-btn').click();
    await expect(page.locator('#counter')).toHaveText('Reto 2 de 2');
    await expect(page.locator('#title')).toHaveText('La noche inquieta');
    await expect(page.locator('#next-top')).toBeDisabled();
    await expect(page).toHaveURL(/\/es\/dojo\/\?set=2,16#16-restless-night$/);
    await expect(page.locator('#lang-switch')).toHaveAttribute('href', '/dojo/?set=2,16#16-restless-night');
    expect(await page.evaluate(() => Object.keys(localStorage))).toEqual(['shell-dojo:progress']);
    expect(errors).toEqual([]);
  });

  test('a link that names no real challenge shows the whole dojo and says so; a hash outside the set is ignored', async ({ page }) => {
    await page.goto('/dojo/?set=99,abc');
    await expect(page.locator('#set-text')).toContainText('names no challenge');
    await expect(page.locator('#counter')).toHaveText('Challenge 1 of 20');
    await page.goto('/dojo/?set=4,5#11-hidden-ninja');
    await expect(page.locator('#counter')).toHaveText('Challenge 1 of 2');
    await expect(page.locator('#title')).toHaveText('A needle in a haystack');
    await page.locator('#set-all').click();
    await expect(page.locator('#counter')).toHaveText('Challenge 4 of 20');
    await expect(page.locator('#set-note')).toBeHidden();
  });
});
