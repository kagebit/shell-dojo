import { readdirSync, readFileSync } from 'node:fs';
import Ajv from 'ajv';
import { describe, expect, it } from 'vitest';
import { checkFlag, parseChallenges } from '../src/lib/challenges';

const dir = new URL('../challenges/', import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith('.yaml'));
const raw = Object.fromEntries(files.map((f) => [f, readFileSync(new URL(f, dir), 'utf8')]));
const schema = JSON.parse(readFileSync(new URL('schema.json', dir), 'utf8'));
const validate = new Ajv({ allErrors: true, strict: false }).compile(schema);

describe('challenges', () => {
  it('has the 5 expected files', () => expect(files).toHaveLength(5));

  it('ids are unique', () => {
    const ids = parseChallenges(raw).map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  for (const file of files) {
    const [c] = parseChallenges({ [file]: raw[file] });
    describe(file, () => {
      it('validates against schema.json', () => {
        expect(validate(c), JSON.stringify(validate.errors)).toBe(true);
      });
      it('id matches the file name and level is 1-2', () => {
        expect(`${c.id}.yaml`).toBe(file);
        expect(c.level).toBeGreaterThanOrEqual(1);
        expect(c.level).toBeLessThanOrEqual(2);
      });
      it('setup only touches /home/dojo/tatami', () => {
        const paths = [...c.setup.replace(/"\$d"\S*/g, '') /* paths under "$d" are inside tatami by construction */.matchAll(/(?:^|[\s="'])(\/[\w.\/-]+)/gm)].map((m) => m[1]);
        for (const p of paths) expect(p.startsWith('/home/dojo/tatami'), p).toBe(true);
      });
      it('flag from setup passes checkFlag; variants do not', async () => {
        const flag = /DOJO\{[a-z_]+\}/.exec(c.setup)![0];
        expect(await checkFlag(c, flag)).toBe(true);
        expect(await checkFlag(c, `  ${flag}\n`)).toBe(true);
        expect(await checkFlag(c, 'DOJO{wrong}')).toBe(false);
        expect(await checkFlag(c, '')).toBe(false);
        expect(await checkFlag(c, flag.toLowerCase())).toBe(false);
        expect(await checkFlag(c, flag.toUpperCase())).toBe(false);
      });
    });
  }
});
