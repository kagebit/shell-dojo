import { readdirSync, readFileSync } from 'node:fs';
import Ajv from 'ajv';
import { describe, expect, it } from 'vitest';
import { parseChallenges } from '../src/lib/challenges';

const dir = new URL('../challenges/', import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith('.yaml'));
const raw = Object.fromEntries(files.map((f) => [f, readFileSync(new URL(f, dir), 'utf8')]));
const schema = JSON.parse(readFileSync(new URL('schema.json', dir), 'utf8'));
const validate = new Ajv({ allErrors: true, strict: false }).compile(schema);

describe('challenges', () => {
  it('has the 18 expected files', () => expect(files).toHaveLength(18));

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
      it('id matches the file name and level is 1-4', () => {
        expect(`${c.id}.yaml`).toBe(file);
        expect(c.level).toBeGreaterThanOrEqual(1);
        expect(c.level).toBeLessThanOrEqual(4);
      });
      it('setup only touches /home/dojo/tatami', () => {
        const paths = [...c.setup.replace(/"\$d"\S*/g, '') /* paths under "$d" are inside tatami by construction */.matchAll(/(?:^|[\s="'])(\/[\w.\/-]+)/gm)].map((m) => m[1]);
        // programs a setup starts (inetd runs /bin/echo or /bin/cat) are read, not written
        for (const p of paths.filter((p) => !/^\/(usr\/)?bin\/\w+$/.test(p))) expect(p.startsWith('/home/dojo/tatami'), p).toBe(true);
      });
      it('setup needs no root and stays put: no chown/su/sudo, cd, .. or network tools', () => {
        // the page runs it as the student (asStudent), so it must work without root
        expect(c.setup.replaceAll('"$d"/..?*', '' /* the cleanup glob for names like ..x */)).not.toMatch(/\b(chown|su|sudo|cd|curl|wget|nc|ssh)\b|\.\./);
      });
      it('every inetd service is echo or cat, run as dojo, on 127.0.0.1 only', () => {
        for (const m of c.setup.matchAll(/(\S+)\s+(stream|dgram)\s+(\S+)\s+(\S+)\s+(\S+)\s+(\S+)/g)) {
          const [, addr, type, proto, wait, user, prog] = m;
          expect(addr, m[0]).toMatch(/^['"]?127\.0\.0\.1:\d{4,5}$/);
          expect([type, proto, wait, user], m[0]).toEqual(['stream', 'tcp', 'nowait', 'dojo']);
          // echo answers and closes; cat only sends back what the caller types (18, which needs callers that stay)
          expect(['/bin/echo', '/bin/cat'], m[0]).toContain(prog);
        }
      });
      it('background loops end on their own (about an hour at most)', () => {
        expect(c.setup).not.toMatch(/while :/);
      });
      // Flags are checked by running each challenge: test/solutions.test.ts.
    });
  }
});
