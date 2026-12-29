const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const INDEX_PATH = path.join(ROOT, 'index.html');
const PORT = Number(process.env.PORT) || 8080;

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.gz': 'application/octet-stream',
};

const BLOCKED_BASENAMES = new Set([
  'server.js',
  'package.json',
  'package-lock.json',
  'README.md',
]);

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Method Not Allowed');
  }

  let pathname = '/';
  try {
    pathname = decodeURIComponent((req.url || '/').split('?')[0]);
  } catch (_) {
    res.writeHead(400, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Bad Request');
  }

  if (pathname === '/healthz') {
    res.writeHead(200, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('ok');
  }

  const normalized = path.posix.normalize(pathname).replace(/^\/+/, '');
  const segments = normalized.split('/').filter(Boolean);
  const isHiddenOrBlocked =
    segments.some((seg) => seg.startsWith('.') || seg === 'docs') ||
    BLOCKED_BASENAMES.has(segments[segments.length - 1]);

  let target = INDEX_PATH;
  if (normalized && !isHiddenOrBlocked) {
    const candidate = path.resolve(ROOT, normalized);
    if (
      candidate.startsWith(ROOT + path.sep) &&
      fs.existsSync(candidate) &&
      fs.statSync(candidate).isFile() &&
      MIME_TYPES[path.extname(candidate)]
    ) {
      target = candidate;
    }
  }

  const ext = path.extname(target);
  const stat = fs.statSync(target);
  const isDataAsset = segments[0] === 'data';
  const headers = {
    ...SECURITY_HEADERS,
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
    'Content-Length': stat.size,
    'Cache-Control': isDataAsset
      ? 'public, max-age=31536000, immutable'
      : (ext === '.html' ? 'no-cache' : 'public, max-age=86400'),
  };
  if (isDataAsset) {
    headers['Access-Control-Allow-Origin'] = '*';
  }

  res.writeHead(200, headers);
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(target).pipe(res);
});

server.listen(PORT, () => {
  console.log(`sMNIST lab listening on http://localhost:${PORT}`);
});
