// The front page may only say about the challenges what challenges/ says. The page is rendered here and
// compared with the files on disk, read independently of the code that builds it.
import { readdirSync, readFileSync } from 'node:fs';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import Landing from '../src/components/Landing.astro';
import { parseChallenges } from '../src/lib/challenges';
import { curriculum } from '../src/lib/curriculum';

const read = (p: string) => readFileSync(p, 'utf8');
const files = readdirSync('challenges').filter((f) => f.endsWith('.yaml')).sort();
const real = files.map((f) => parse(read(`challenges/${f}`)) as { id: string; level: number; title: { en: string; es: string } });
const plan = JSON.parse(read('challenges/plan.json')) as Record<string, number>;
const inLevel = (n: string) => real.filter((c) => c.level === Number(n));
const plannedLeft = Object.entries(plan).reduce((sum, [n, p]) => sum + Math.max(0, p - inLevel(n).length), 0);
const PLANNED_WORD = { en: /\bplanned\b/i, es: /\bprevist[oa]s?\b/i };

describe('the plan', () => {
  it('covers every challenge: no level holds more than planned (update challenges/plan.json)', () => {
    for (const c of real) expect(plan, c.id).toHaveProperty(String(c.level));
    for (const n of Object.keys(plan)) expect(inLevel(n).length, `level ${n}`).toBeLessThanOrEqual(plan[n]);
  });

  it('a number with no file is planned, in the level that is short of one', () => {
    const all = parseChallenges(Object.fromEntries(files.map((f) => [f, read(`challenges/${f}`)])));
    const some = all.filter((c) => !['02', '19', '20'].includes(c.id.slice(0, 2)));
    const levels = curriculum(some, { 1: 4, 2: 6, 3: 5, 4: 5 });
    expect(levels.map((l) => l.solvable)).toEqual([3, 6, 5, 3]);
    expect(levels.flatMap((l) => l.slots.filter((s) => !s.challenge).map((s) => [l.level, s.number]))).toEqual([[1, 2], [4, 19], [4, 20]]);
  });
});

describe.each(['en', 'es'] as const)('front page (%s)', (lang) => {
  let html = '';
  beforeAll(async () => {
    html = await (await AstroContainer.create()).renderToString(Landing, { props: { lang }, partial: false });
  });
  const text = () => html.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

  it('every challenge count on the page is the number of files (or the planned total)', () => {
    const counts = [...`${html.match(/name="description" content="([^"]*)"/)![1]} ${text()}`.matchAll(/(\d+)\s+(?:retos|challenges)\b/g)].map((m) => Number(m[1]));
    expect(counts.length).toBeGreaterThanOrEqual(4); // description, lead, belts, levels heading
    for (const n of counts) expect([real.length, real.length + plannedLeft]).toContain(n);
    expect(Number(text().match(/(?:challenge|reto) 1 (?:of|de) (\d+)/)![1])).toBe(real.length);
  });

  it('lists exactly the challenges that exist, linked to the dojo', () => {
    const dojo = lang === 'es' ? '/es/dojo/' : '/dojo/';
    const listed = [...html.matchAll(/<a href="([^"]*)" data-id="([^"]+)"/g)].map((m) => [m[1], m[2]]);
    expect(listed).toEqual(real.map((c) => [`${dojo}#${c.id}`, c.id]));
    for (const c of real) expect(html).toContain(c.title[lang].replaceAll("'", '&#39;'));
  });

  it('each belt counts its own level, one notch per challenge', () => {
    for (const n of Object.keys(plan)) {
      const belt = html.match(new RegExp(`<li data-level="${n}"[\\s\\S]*?</li>`))![0];
      expect(belt.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '), n).toMatch(new RegExp(`0 (?:of|de) ${inLevel(n).length} (?:solved|superados)`));
      expect([...belt.matchAll(/<i data-id="([^"]+)"/g)].map((m) => m[1])).toEqual(inLevel(n).map((c) => c.id));
      expect(belt.match(/class="planned"/g)?.length ?? 0).toBe(Math.max(0, plan[n] - inLevel(n).length));
    }
  });

  it('says "planned" only for what has no file', () => {
    expect(html.match(/<li class="planned"/g)?.length ?? 0).toBe(plannedLeft);
    expect(PLANNED_WORD[lang].test(text())).toBe(plannedLeft > 0);
  });
});

describe('no count written by hand', () => {
  it('no source under src/ states a number of challenges', () => {
    const sources = (readdirSync('src', { recursive: true }) as string[]).filter((f) => /\.(astro|ts|md)$/.test(f));
    expect(sources.length).toBeGreaterThan(20);
    for (const f of sources) expect(read(`src/${f}`).match(/\b\d+\s+(?:retos|challenges)\b/gi), f).toBeNull();
  });

  it('the READMEs state the real count', () => {
    expect(read('README.md')).toContain(`There are ${real.length} challenges`);
    expect(read('README.es.md')).toContain(`Hay ${real.length} retos`);
  });
});
