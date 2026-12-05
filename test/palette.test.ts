// The shared palette (src/palette) is a copy of _hq/kit/palette made by _hq/scripts/sync-palette.sh.
// Edit it there and sync every web: a local edit fails here.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';

const PINNED = '9d9956e1dee45d5c6380cd7db1c9f98bb87f6a723ada48cb8075bbe9cd3e967b';

test('src/palette/kagebit.css is the shared palette, unchanged', () => {
  expect(createHash('sha256').update(readFileSync('src/palette/kagebit.css')).digest('hex')).toBe(PINNED);
});

test('the web loads the shared palette and never redefines a --kg- token', () => {
  const files: string[] = [];
  const walk = (d: string) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (/\.(css|astro|ts|tsx)$/.test(f)) files.push(p); } };
  walk('src');
  const others = files.filter((f) => !f.includes('palette'));
  expect(others.some((f) => readFileSync(f, 'utf8').includes('palette/kagebit.css'))).toBe(true);
  for (const f of others) expect(readFileSync(f, 'utf8'), f).not.toMatch(/--kg-[a-z-]+\s*:/);
});
