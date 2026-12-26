// Read the anonymous public board page. Pinterest can change its page data format.
const boardPath = /^\/[a-zA-Z0-9_]+\/[a-zA-Z0-9_-]+\/$/;
const imagePath = /^\/(?:236x|474x|736x)\/[a-zA-Z0-9_\/-]+\.(?:jpg|jpeg|png|webp)$/i;
const cache = new Map();

function json(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
}

function validImage(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname === 'i.pinimg.com' && !url.port &&
      !url.username && !url.password && imagePath.test(url.pathname);
  } catch { return false; }
}

async function readBoard(path) {
  const cached = cache.get(path);
  if (cached && Date.now() - cached.time < 300000) return cached.board;
  const response = await fetch('https://www.pinterest.com' + path, {
    signal: AbortSignal.timeout(20000), redirect: 'error',
    headers: { 'User-Agent': 'Mozilla/5.0', Accept: 'text/html' }
  });
  if (!response.ok) throw new Error('Pinterest could not be reached.');
  const html = await response.text();
  if (html.length > 8000000) throw new Error('Pinterest returned an unexpected page.');
  const match = html.match(/<script id="__PWS_INITIAL_PROPS__" type="application\/json">([\s\S]*?)<\/script>/);
  if (!match) throw new Error('Pinterest did not return public board data.');
  const state = JSON.parse(match[1]).initialReduxState;
  const board = Object.values(state?.boards || {}).find(b =>
    typeof b.url === 'string' && b.url.toLowerCase() === path.toLowerCase() && b.privacy === 'public');
  if (!board) throw new Error('This board is private or could not be found.');
  const feed = state.feeds?.['boardfeed:' + board.id] || [];
  const pins = feed.filter(item => item.type === 'pin').map(item => {
    const pin = state.pins?.[item.id];
    const image = pin?.images?.['236x']?.url;
    if (!pin || !validImage(image) || !/^[a-zA-Z0-9_-]+$/.test(pin.id)) return null;
    return { id: pin.id, image, width: pin.images['236x'].width, height: pin.images['236x'].height };
  }).filter(Boolean).slice(0, 50);
  const result = { name: board.name, pins };
  if (cache.size >= 30) cache.delete(cache.keys().next().value);
  cache.set(path, { time: Date.now(), board: result });
  return result;
}

export function pinterestMiddleware(req, res, next) {
  const url = new URL(req.url || '/', 'http://localhost');
  if (!['/api/pinterest/board', '/api/pinterest/image'].includes(url.pathname)) return next();
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed.' });
  (async () => {
    if (url.pathname.endsWith('/board')) {
      const path = url.searchParams.get('path') || '';
      if (!boardPath.test(path)) return json(res, 400, { error: 'Invalid board link.' });
      return json(res, 200, await readBoard(path));
    }
    const src = url.searchParams.get('url') || '';
    if (!validImage(src)) return json(res, 400, { error: 'Invalid image URL.' });
    const response = await fetch(src, { signal: AbortSignal.timeout(15000), redirect: 'error' });
    const type = response.headers.get('content-type') || '';
    if (!response.ok || !/^image\/(jpeg|png|webp)(?:;|$)/i.test(type))
      return json(res, 502, { error: 'Image unavailable.' });
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length > 3000000) return json(res, 502, { error: 'Image too large.' });
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'public, max-age=3600', 'X-Content-Type-Options': 'nosniff' });
    res.end(bytes);
  })().catch(error => {
    if (!res.headersSent) json(res, 502, { error: error.message || 'Pinterest could not be reached.' });
    else res.end();
  });
}

export function pinterestPlugin() {
  return {
    name: 'local-pinterest-board',
    configureServer(server) { server.middlewares.use(pinterestMiddleware); },
    configurePreviewServer(server) { server.middlewares.use(pinterestMiddleware); }
  };
}
