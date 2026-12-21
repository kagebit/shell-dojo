// CloudFront Function (cloudfront-js-2.0), event "viewer request". NOT deployed or tested on AWS.
var BOTS = /GPTBot|ChatGPT-User|OAI-SearchBot|ClaudeBot|Claude-Web|anthropic-ai|CCBot|Google-Extended|Bytespider|Amazonbot|PerplexityBot|Omgilibot|Applebot-Extended|Diffbot|ImagesiftBot|cohere-ai|Meta-ExternalAgent|FacebookBot|Timpibot|Scrapy/i;
var TOOLS = /HeadlessChrome|python-requests|Go-http-client|^curl\/|^Wget\/|node-fetch|axios/i;
var TRAP = '/internal-data-map';

function handler(event) {
  var request = event.request;
  var uri = request.uri;
  var ua = request.headers['user-agent'] ? request.headers['user-agent'].value : '';

  if (uri === '/robots.txt') return request; // everyone may read the rules
  if (uri.indexOf(TRAP) === 0) return decoy(uri);

  // The guest image (/v86/bzImage) has no extension: it must not be turned into a folder.
  var isFile = uri.indexOf('/v86/') === 0 || (/\.[a-z0-9]+$/i.test(uri) && !/\.html$/i.test(uri));
  if (!ua || BOTS.test(ua) || (!isFile && TOOLS.test(ua))) {
    return { statusCode: 403, statusDescription: 'Forbidden' };
  }

  // Static build on S3: /dojo/ and /dojo are served by /dojo/index.html.
  if (uri.charAt(uri.length - 1) === '/') request.uri = uri + 'index.html';
  else if (!isFile && !/\.html$/i.test(uri)) request.uri = uri + '/index.html';
  return request;
}

// Fake data that only links to more fake data.
function decoy(uri) {
  var base = uri.replace(/\/+$/, '');
  var links = [];
  for (var i = 1; i <= 8; i++) links.push({ id: i, records: base + '/' + i, next: base + '/' + i + '/next' });
  return {
    statusCode: 200,
    statusDescription: 'OK',
    headers: { 'content-type': { value: 'application/json' }, 'cache-control': { value: 'no-store' }, 'x-robots-tag': { value: 'noindex, nofollow' } },
    body: JSON.stringify({ data: { version: 2, self: base, nodes: links } }),
  };
}
