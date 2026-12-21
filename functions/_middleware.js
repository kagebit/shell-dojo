// Cloudflare Pages Function, in front of every route in _routes.json. robots.txt asks; this enforces.
// shortcut: the blocklist and counters live in one isolate's memory; use KV or a WAF rule if scrapers return.

// Google-Extended and Applebot-Extended are robots.txt tokens only: they are never sent as a User-Agent.
const BOTS = /GPTBot|ChatGPT-User|OAI-SearchBot|ClaudeBot|Claude-Web|anthropic-ai|CCBot|Bytespider|Amazonbot|PerplexityBot|Omgilibot|Diffbot|ImagesiftBot|cohere-ai|Meta-ExternalAgent|FacebookBot|Timpibot|Scrapy/i;
const TOOLS = /HeadlessChrome|python-requests|Go-http-client|curl\/|wget\/|node-fetch|axios/i;
export const TRAP = '/api/internal-data-map';
const BLOCK_MS = 60 * 60 * 1000; // short: a school shares one address
const TRAP_LIMIT = 5; // trap requests per address per minute before 429

const blocked = new Map(); // ip -> until
const hits = new Map(); // ip -> { n, until }

const deny = () => new Response('Forbidden', { status: 403, headers: { 'Content-Type': 'text/plain', 'X-Robots-Tag': 'noai, noimageai, noarchive' } });

const decoy = (depth, path) => ({
  id: path,
  next: `${TRAP}?node=${path}`,
  children: depth ? [0, 1, 2].map((i) => decoy(depth - 1, `${path}.${i}`)) : [],
});

function prune(map, now) {
  if (map.size > 5000) for (const [key, value] of map) if ((value.until ?? value) <= now) map.delete(key);
}

export async function onRequest({ request, next }) {
  const path = new URL(request.url).pathname.replace(/(.)\/+$/, '$1');
  if (path === '/robots.txt') return next(); // bots must be able to read the rules

  const ua = request.headers.get('User-Agent') ?? '';
  if (!ua || BOTS.test(ua)) return deny();
  const page = !/\.[a-z0-9]+$/i.test(path) || path.endsWith('.html');
  if (page && TOOLS.test(ua)) return deny();

  const ip = request.headers.get('CF-Connecting-IP'); // set by Cloudflare; without it nothing is banned
  const now = Date.now();

  if (path === TRAP) {
    const key = ip ?? 'unknown';
    prune(hits, now);
    let hit = hits.get(key);
    if (!hit || hit.until <= now) hits.set(key, (hit = { n: 0, until: now + 60_000 }));
    if (++hit.n > TRAP_LIMIT) {
      return new Response('Too many requests', { status: 429, headers: { 'Retry-After': String(Math.ceil((hit.until - now) / 1000)) } });
    }
    console.log(JSON.stringify({ trap: path, ip, ua, at: new Date(now).toISOString() }));
    if (ip) {
      prune(blocked, now);
      blocked.set(ip, now + BLOCK_MS);
    }
    await new Promise((done) => setTimeout(done, 500));
    return Response.json(decoy(3, '0'), { headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noai, noimageai, noarchive' } });
  }

  if (ip && blocked.get(ip) > now) return deny();
  return next();
}
