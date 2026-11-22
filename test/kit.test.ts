// The shared site kit (src/kit) is a copy of _hq/kit/site made by _hq/scripts/sync-site-kit.sh.
// Edit it there, sync every site and paste the hashes the script prints: a local edit fails here.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { LEGAL_PAGES, legalPath, policiesColumn } from '../src/kit/legal';

const PINNED: Record<string, string> = {
  'legal.ts': 'b3eef1be850a120c2739c45848d5a5f74d2288153ac9cf005efe3b1a7e9b9e94',
  'LegalPage.astro': '5674bf098e3686d34b19f16719140ba9b5fd0c87b78485feac3020b90ebbc5a8',
  'SiteFooter.astro': 'ef196f032eae53b40de0043cdc3e8a70b69d89269f58d4dd1b822e925f2c6d8a',
};
const kit = new URL('../src/kit/', import.meta.url);
const pages = new URL('../src/pages/', import.meta.url);

describe('shared site kit', () => {
  test('src/kit holds exactly the pinned files, unchanged', () => {
    expect(readdirSync(kit).sort()).toEqual(Object.keys(PINNED).sort());
    for (const [file, sum] of Object.entries(PINNED)) {
      expect(createHash('sha256').update(readFileSync(new URL(file, kit))).digest('hex'), file).toBe(sum);
    }
  });

  test('every policy page exists in both languages', () => {
    for (const lang of ['en', 'es'] as const) {
      for (const page of LEGAL_PAGES) {
        const file = new URL(`.${legalPath(lang, page).replace(/\/$/, '')}.md`, pages);
        const md = readFileSync(file, 'utf8');
        expect(md, `${lang}/${page}`).toContain(`lang: ${lang}\npage: ${page}\n`);
      }
    }
    expect(policiesColumn('es').links).toHaveLength(LEGAL_PAGES.length);
  });

  test('the privacy pages say the virtual machine has no network and progress stays in localStorage', () => {
    const en = readFileSync(new URL('privacy.md', pages), 'utf8');
    const es = readFileSync(new URL('es/privacidad.md', pages), 'utf8');
    for (const s of ['**no network connection**', '`localStorage`', '`shell-dojo:progress`']) expect(en).toContain(s);
    for (const s of ['**no tiene conexión de red**', '`localStorage`', '`shell-dojo:progress`']) expect(es).toContain(s);
  });

  test('the old licence pages are gone (replaced by the policy pages)', () => {
    expect(existsSync(new URL('licenses', pages))).toBe(false);
    expect(existsSync(new URL('es/licencias', pages))).toBe(false);
  });
});
