import { readFileSync, readdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';

test('the production build ships obfuscated scripts and no source maps', () => {
  const files = readdirSync('dist', { recursive: true }).map(String);
  expect(files.filter((f) => f.endsWith('.map'))).toEqual([]);
  const ours = files.filter((f) => /^_astro\/(?!vendor).*\.js$/.test(f));
  expect(ours.length).toBeGreaterThan(0);
  expect(ours.filter((f) => /_0x[0-9a-f]{4}/.test(readFileSync(`dist/${f}`, 'utf8'))).length).toBeGreaterThan(0);
});

test('the edge function leaves every built file where it is', () => {
  const handler = new Function(`${readFileSync('deploy/viewer-request.js', 'utf8')}; return handler;`)() as (event: unknown) => { uri?: string };
  const files = readdirSync('dist', { recursive: true, withFileTypes: true }).filter((f) => f.isFile() && f.name !== '_headers');
  for (const f of files) {
    const uri = `${f.parentPath}/${f.name}`.slice('dist'.length);
    expect(handler({ request: { uri, headers: { 'user-agent': { value: 'Mozilla/5.0' } } } }).uri, uri).toBe(uri);
  }
});
