import { describe, expect, it } from 'vitest';
import { exportProgress, loadProgress, resumeIndex, saveProgress, type Progress } from '../src/lib/progress';

const empty: Progress = { version: 1, solved: {}, hints: {} };
const fakeStorage = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};
const throwing = {
  getItem: () => { throw new Error('blocked'); },
  setItem: () => { throw new Error('full'); },
};

describe('progress', () => {
  it('round-trips through a fake storage', () => {
    const s = fakeStorage();
    const p: Progress = { version: 1, solved: { '01-first-steps': '2026-01-01T00:00:00Z' }, hints: { '01-first-steps': 2 } };
    expect(saveProgress(p, s)).toBe(true);
    expect(loadProgress(s)).toEqual(p);
  });
  it('empty storage gives empty progress', () => expect(loadProgress(fakeStorage())).toEqual(empty));
  it('garbage JSON gives empty progress', () => {
    expect(loadProgress({ getItem: () => '{not json' })).toEqual(empty);
  });
  it('wrong version gives empty progress', () => {
    expect(loadProgress({ getItem: () => JSON.stringify({ version: 2, solved: {}, hints: {} }) })).toEqual(empty);
    expect(loadProgress({ getItem: () => JSON.stringify({ version: 1, solved: { a: 'd', b: 5 }, hints: { a: 9, b: -2, c: 'x', d: 1.7 } }) })).toEqual({ version: 1, solved: { a: 'd' }, hints: { a: 3, b: 0, d: 1 } });
  });
  it('throwing storage gives empty progress and save returns false', () => {
    expect(loadProgress(throwing)).toEqual(empty);
    expect(saveProgress(empty, throwing)).toBe(false);
  });
  it('exportProgress includes app and data', () => {
    expect(JSON.parse(exportProgress(empty))).toMatchObject({ app: 'shell-dojo', version: 1, solved: {}, hints: {} });
  });
  it('resumeIndex: the first unsolved challenge, or the last one when all are solved', () => {
    const ids = ['01', '02', '03'];
    const p = (solved: string[]): Progress => ({ version: 1, solved: Object.fromEntries(solved.map((id) => [id, 'd'])), hints: {} });
    expect(resumeIndex(p([]), ids)).toBe(0);
    expect(resumeIndex(p(['01']), ids)).toBe(1);
    expect(resumeIndex(p(['01', '03']), ids)).toBe(1);
    expect(resumeIndex(p(['01', '02', '03']), ids)).toBe(2);
    expect(resumeIndex(p(['99-removed']), ids)).toBe(0); // ids from an older version are ignored
    expect(resumeIndex(p([]), [])).toBe(0);
  });
});
