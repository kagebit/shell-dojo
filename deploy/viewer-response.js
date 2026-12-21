// CloudFront Function (cloudfront-js-2.0), event "viewer response". NOT deployed or tested on AWS.
// shell-dojo's pages carry no CSP of their own, so the whole policy of public/_headers is sent here (a test keeps them equal).
function handler(event) {
  var h = event.response.headers;
  var set = {
    'x-robots-tag': 'noai, noimageai, noarchive',
    'x-content-type-options': 'nosniff',
    'x-frame-options': 'DENY',
    'referrer-policy': 'no-referrer',
    'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
    'strict-transport-security': 'max-age=31536000; includeSubDomains',
    'content-security-policy': "default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self'; style-src-elem 'self' 'unsafe-inline'; style-src-attr 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self'; worker-src 'self' blob:; manifest-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
    'cross-origin-opener-policy': 'same-origin',
    'cross-origin-resource-policy': 'same-origin',
  };
  var uri = event.request.uri;
  if (uri.indexOf('/_astro/') === 0) set['cache-control'] = 'public, max-age=31536000, immutable';
  else if (uri.indexOf('/v86/') === 0) set['cache-control'] = 'public, max-age=3600, must-revalidate';
  for (var name in set) h[name] = { value: set[name] };
  return event.response;
}
