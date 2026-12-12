// The shared palette (src/palette) is a copy of _hq/kit/palette made by _hq/scripts/sync-palette.sh.
// Edit it there and sync every web: a local edit fails here.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';

const PINNED = '5e86810e2e099c3b3e2b260ed6188115ca45f5c41b9b0a5c79892cba220452a7';

test('src/palette/kagebit.css is the shared palette, unchanged', () => {
  expect(createHash('sha256').update(readFileSync('src/palette/kagebit.css')).digest('hex')).toBe(PINNED);
});

test('the web loads the shared palette and never redefines a --kb- token', () => {
  const files: string[] = [];
  const walk = (d: string) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (/\.(css|astro|ts|tsx)$/.test(f)) files.push(p); } };
  walk('src');
  // the brand kit's own copies (palette, and the typefaces' fonts.css from sync-brand.sh) may define --kb- tokens
  const others = files.filter((f) => !f.includes('palette') && !f.endsWith(join('fonts', 'fonts.css')));
  expect(others.some((f) => readFileSync(f, 'utf8').includes('palette/kagebit.css'))).toBe(true);
  for (const f of others) expect(readFileSync(f, 'utf8'), f).not.toMatch(/--kb-[a-z-]+\s*:/);
});
