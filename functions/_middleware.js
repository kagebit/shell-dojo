// Cloudflare Pages Function middleware: ports deploy/viewer-request.js to Cloudflare Pages Free.
// Blocks empty UAs, known AI crawlers, and scraping scripts on HTML pages; serves decoy JSON on /internal-data-map.
const BOTS = /GPTBot|ChatGPT-User|OAI-SearchBot|ClaudeBot|Claude-Web|anthropic-ai|CCBot|Google-Extended|Bytespider|Amazonbot|PerplexityBot|Omgilibot|Applebot-Extended|Diffbot|ImagesiftBot|cohere-ai|Meta-ExternalAgent|FacebookBot|Timpibot|Scrapy/i;
const TOOLS = /HeadlessChrome|python-requests|Go-http-client|^curl\/|^Wget\/|node-fetch|axios/i;
const TRAP = '/internal-data-map';

function decoy(pathname) {
  const base = pathname.replace(/\/+$/, '');
  const nodes = Array.from({ length: 8 }, (_, idx) => {
    const i = idx + 1;
    return { id: i, records: `${base}/${i}`, next: `${base}/${i}/next` };
  });
  return new Response(JSON.stringify({ data: { version: 2, self: base, nodes } }), {
    status: 200,
    headers: {
      'content-type': 'application/json',
      'cache-control': 'no-store',
      'x-robots-tag': 'noindex, nofollow',
    },
  });
}

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const path = url.pathname;
  const ua = context.request.headers.get('user-agent') || '';

  if (path === '/robots.txt') return context.next();
  if (path === TRAP || path.startsWith(`${TRAP}/`)) return decoy(path);

  const isFile = path.startsWith('/v86/') || (/\.[a-z0-9]+$/i.test(path) && !/\.html$/i.test(path));
  if (!ua || BOTS.test(ua) || (!isFile && TOOLS.test(ua))) {
    return new Response('Forbidden', { status: 403, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  }

  return context.next();
}
