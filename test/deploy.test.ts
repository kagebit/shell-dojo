import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';

const load = (file: string) =>
  new Function(`${readFileSync(new URL(`../deploy/${file}`, import.meta.url), 'utf8')}; return handler;`)() as (event: unknown) => any;
const request = load('viewer-request.js');
const ask = (uri: string, ua: string | null) =>
  request({ request: { uri, headers: ua === null ? {} : { 'user-agent': { value: ua } } } });
const respond = (uri: string) => load('viewer-response.js')({ request: { uri }, response: { headers: {} } }).headers;
const browser = 'Mozilla/5.0 (X11; Linux x86_64) Chrome/140 Safari/537.36';

describe('edge functions', () => {
  test('a browser gets the page, folders resolve to index.html', () => {
    expect(ask('/', browser).uri).toBe('/index.html');
    expect(ask('/es', browser).uri).toBe('/es/index.html');
    expect(ask('/social.png', browser).uri).toBe('/social.png');
    expect(ask('/v86/bzImage', browser).uri).toBe('/v86/bzImage');
  });
  test('empty and crawler user agents get 403, but may read robots.txt', () => {
    for (const ua of [null, '', 'Mozilla/5.0 (compatible; GPTBot/1.2)', 'CCBot/2.0']) expect(ask('/', ua).statusCode).toBe(403);
    expect(ask('/robots.txt', 'CCBot/2.0').uri).toBe('/robots.txt');
  });
  test('scripts get 403 on pages, not on files', () => {
    expect(ask('/es/', 'python-requests/2.31').statusCode).toBe(403);
    expect(ask('/', 'curl/8.14.1').statusCode).toBe(403);
    expect(ask('/social.png', 'curl/8.14.1').uri).toBe('/social.png');
  });
  test('the trap answers with decoy data, and robots.txt forbids it', () => {
    expect(JSON.parse(ask('/internal-data-map', browser).body).data.nodes).toHaveLength(8);
    const robots = readFileSync(new URL('../public/robots.txt', import.meta.url), 'utf8');
    expect(robots).toContain('User-agent: GPTBot\nDisallow: /\n');
    expect(robots).toContain('Disallow: /internal-data-map');
  });
  test('responses carry the headers', () => {
    const h = respond('/');
    expect(h['x-robots-tag'].value).toBe('noai, noimageai, noarchive');
    const csp = /Content-Security-Policy: (.+)/.exec(readFileSync(new URL('../public/_headers', import.meta.url), 'utf8'))![1];
    expect(h['content-security-policy'].value).toBe(csp);
    expect(respond('/_astro/x.js')['cache-control'].value).toContain('immutable');
  });
  test('cloudflare pages middleware mirrors edge filtering, /v86/ assets, and decoy trap', async () => {
    const { onRequest } = await import('../functions/_middleware.js');
    const call = (path: string, ua: string | null) => {
      const headers: Record<string, string> = ua === null ? {} : { 'user-agent': ua };
      return onRequest({
        request: new Request(`https://dojo.kagebit.qzz.io${path}`, { headers }),
        next: async () => new Response('ok', { status: 200 }),
      });
    };
    expect((await call('/', browser)).status).toBe(200);
    expect((await call('/v86/bzImage', 'curl/8.14.1')).status).toBe(200);
    expect((await call('/robots.txt', 'CCBot/2.0')).status).toBe(200);
    expect((await call('/', null)).status).toBe(403);
    expect((await call('/es/', 'GPTBot/1.2')).status).toBe(403);
    expect((await call('/', 'curl/8.14.1')).status).toBe(403);
    const trap = await call('/internal-data-map', browser);
    expect(trap.status).toBe(200);
    expect((await trap.json()).data.nodes).toHaveLength(8);
  });
  test('public/_headers unsets Cache-Control before setting immutable on /_astro/*', () => {
    const headers = readFileSync(new URL('../public/_headers', import.meta.url), 'utf8');
    expect(headers).toMatch(/\/_astro\/\*\r?\n\s+! Cache-Control\r?\n\s+Cache-Control: public, max-age=31536000, immutable/);
  });
});
