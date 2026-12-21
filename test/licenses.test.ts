// Written by _hq/scripts/site-licenses.mjs. Every shipped package keeps its licence text under /licenses/.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';

const EXTRA: string[] = [];
const NOTICES = false;
const IMAGE: string[] = ["GPL-3.0.txt","SeaBIOS-LGPL-3.0.txt","busybox-LICENSE.txt","busybox-bzip2-LICENSE.txt","gcc-COPYING.RUNTIME.txt","linux-COPYING.txt","linux-GPL-2.0.txt","linux-Linux-syscall-note.txt","musl-COPYRIGHT.txt"];
const read = (p: string) => readFileSync(p, 'utf8');
const pkg = JSON.parse(read('package.json'));
const shipped = new Map<string, string>();
const walk = (name: string, deep: boolean) => {
  if (shipped.has(name)) return;
  const p = JSON.parse(read(join('node_modules', name, 'package.json')));
  shipped.set(name, p.version);
  if (deep) Object.keys(p.dependencies ?? {}).forEach((d) => walk(d, true));
};
Object.keys(pkg.dependencies ?? {}).forEach((n) => walk(n, !/^(astro|@astrojs\/)/.test(n)));
EXTRA.forEach((n) => walk(n, false));

it.each([...shipped])('serves the licence of %s %s', (name, version) => {
  const file = `public/licenses/${name.replace('@', '').replace('/', '-')}.txt`;
  expect(existsSync(file), file).toBe(true);
  expect(read(file)).toContain(`${name} ${version}`);
  expect(read(file).length).toBeGreaterThan(300);
});
if (NOTICES) it('keeps THIRD_PARTY_NOTICES.md with every package and its text', () => {
  const notices = read('THIRD_PARTY_NOTICES.md');
  for (const [name, version] of shipped) expect(notices).toContain(`## ${name} ${version}`);
});
if (IMAGE.length) it.each(IMAGE)('serves the image licence %s', (f) => expect(read(`public/licenses/image/${f}`).length).toBeGreaterThan(300));
