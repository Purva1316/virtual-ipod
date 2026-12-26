const prefix = 'fluent-emoji-flat';
const validName = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const api = 'https://api.iconify.design';
let collectionCache;
let collectionTime = 0;

function json(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
}

async function getCollection() {
  if (collectionCache && Date.now() - collectionTime < 3600000) return collectionCache;
  const response = await fetch(`${api}/collection?prefix=${prefix}`, { signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error('Sticker library unavailable.');
  const data = await response.json();
  collectionCache = [...new Set(Object.values(data.categories || {}).flat())].filter(name =>
    typeof name === 'string' && name.length <= 100 && validName.test(name) &&
    /heart|star|flower|butterfly|cherry|strawberry|rainbow|cloud|moon|sun|gem|sparkle|music|mushroom|candy|bow|balloon|cat|dog|planet|fire|cake|apple|lemon|frog/.test(name) &&
    !/^(flag|clock|keycap|person|man|woman|family|couple|hand)-/.test(name));
  collectionTime = Date.now();
  return collectionCache;
}

function sample(items, count) {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, count);
}

export function stickerMiddleware(req, res, next) {
  const url = new URL(req.url || '/', 'http://localhost');
  if (!['/api/stickers', '/api/stickers/icon'].includes(url.pathname)) return next();
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed.' });
  (async () => {
    if (url.pathname.endsWith('/icon')) {
      const name = url.searchParams.get('name') || '';
      if (name.length > 100 || !validName.test(name)) return json(res, 400, { error: 'Invalid sticker.' });
      const response = await fetch(`${api}/${prefix}/${name}.svg`, { signal: AbortSignal.timeout(12000), redirect: 'error' });
      const type = response.headers.get('content-type') || '';
      if (!response.ok || !type.includes('image/svg+xml')) throw new Error('Sticker unavailable.');
      const svg = await response.text();
      if (svg.length > 150000 || !svg.includes('<svg')) throw new Error('Invalid sticker image.');
      res.writeHead(200, { 'Content-Type': 'image/svg+xml; charset=utf-8', 'Cache-Control': 'public, max-age=86400', 'X-Content-Type-Options': 'nosniff' });
      return res.end(svg);
    }
    const query = (url.searchParams.get('query') || '').trim().slice(0, 60);
    if (!query) return json(res, 200, { names: sample(await getCollection(), 12) });
    const params = new URLSearchParams({ query, prefix, limit: '48' });
    const response = await fetch(`${api}/search?${params}`, { signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw new Error('Sticker search unavailable.');
    const data = await response.json();
    const names = (data.icons || []).filter(id => id.startsWith(prefix + ':')).map(id => id.slice(prefix.length + 1))
      .filter(name => name.length <= 100 && validName.test(name));
    return json(res, 200, { names: sample(names, 12) });
  })().catch(() => {
    if (!res.headersSent) json(res, 502, { error: 'Could not reach the sticker library. Please try again.' });
    else res.end();
  });
}

export function stickerPlugin() {
  return {
    name: 'external-sticker-library',
    configureServer(server) { server.middlewares.use(stickerMiddleware); },
    configurePreviewServer(server) { server.middlewares.use(stickerMiddleware); }
  };
}
