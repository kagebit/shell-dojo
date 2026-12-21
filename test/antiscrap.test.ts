import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-ignore: plain JS Pages Function, no types
import { TRAP, onRequest } from '../functions/_middleware.js';

const BROWSER = 'Mozilla/5.0 (X11; Linux x86_64) Chrome/140.0 Safari/537.36';
const get = async (path: string, ua: string, ip = '203.0.113.1'): Promise<Response> =>
  onRequest({ request: new Request(`https://example.test${path}`, { headers: { 'User-Agent': ua, 'CF-Connecting-IP': ip } }), next: async () => new Response('page') });

describe('anti-scraping filter', () => {
  it('lets browsers in and keeps AI bots and empty user agents out', async () => {
    expect((await get('/', BROWSER)).status).toBe(200);
    expect((await get('/', '')).status).toBe(403);
    expect((await get('/app.js', 'Mozilla/5.0 (compatible; GPTBot/1.2)')).status).toBe(403);
  });

  it('blocks tools on pages only, and always serves robots.txt', async () => {
    expect((await get('/', 'python-requests/2.31')).status).toBe(403);
    expect((await get('/social.png', 'curl/8.5.0')).status).toBe(200);
    expect((await get('/robots.txt', 'ClaudeBot/1.0')).status).toBe(200);
  });

  it('answers the trap with a decoy, blocks that address only, and rate limits the trap', async () => {
    const first = await get(TRAP, BROWSER, '203.0.113.9');
    expect(first.status).toBe(200);
    expect(((await first.json()) as { next: string }).next).toContain(TRAP);
    expect((await get('/', BROWSER, '203.0.113.9')).status).toBe(403);
    expect((await get('/', BROWSER, '203.0.113.10')).status).toBe(200);
    for (let i = 0; i < 4; i++) await get(TRAP, BROWSER, '203.0.113.9');
    const limited = await get(TRAP, BROWSER, '203.0.113.9');
    expect(limited.status).toBe(429);
    expect(Number(limited.headers.get('Retry-After'))).toBeGreaterThan(0);
  });

  it('robots.txt and the trap agree', () => {
    const robots = readFileSync('public/robots.txt', 'utf8');
    for (const bot of ['GPTBot', 'ClaudeBot', 'CCBot', 'Google-Extended', 'Applebot-Extended', 'PerplexityBot']) expect(robots).toContain(`User-agent: ${bot}\nDisallow: /`);
    expect(robots).toContain(`Disallow: ${TRAP}`);
  });
});
