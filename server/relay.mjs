// İSTEĞE BAĞLI röle sunucusu: ikinci cihazdan (ör. eski telefon/tablet) yönetim için.
// Bağımlılık yok (yalnızca Node.js). Statik dosyaları sunar + SSE yayın kanalı + POST komut.
//   MOOD_KEY=gizli-anahtar PORT=8787 node server/relay.mjs
// Yayın ekranı:  https://SUNUCU/index.html?relay=https://SUNUCU&key=gizli-anahtar
// Yönetim:       https://SUNUCU/admin.html?relay=https://SUNUCU&key=gizli-anahtar
// Not: Bu sunucu TikTok'a BAĞLANMAZ; yalnızca sizin iki cihazınız arasında komut taşır.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { timingSafeEqual } from 'node:crypto';

const ROOT = resolve(new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const PORT = Number(process.env.PORT) || 8787;
const KEY = process.env.MOOD_KEY || '';
if (KEY.length < 12) { console.error('MOOD_KEY ortam değişkeni en az 12 karakter olmalı.'); process.exit(1); }

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json',
  '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.mp4': 'video/mp4', '.md': 'text/plain; charset=utf-8' };
const clients = new Set();
const hits = new Map(); // basit hız sınırı: IP başına dakikada 600 komut

function keyOk(k) {
  const a = Buffer.from(String(k || '')), b = Buffer.from(KEY);
  return a.length === b.length && timingSafeEqual(a, b);
}
function limited(ip) {
  const now = Date.now(), w = hits.get(ip) || { n: 0, t: now };
  if (now - w.t > 60000) { w.n = 0; w.t = now; }
  w.n++; hits.set(ip, w); return w.n > 600;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  if (url.pathname === '/events') {
    if (!keyOk(url.searchParams.get('key'))) { res.writeHead(401).end(); return; }
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', connection: 'keep-alive' });
    res.write('retry: 2000\n\n');
    clients.add(res);
    const ka = setInterval(() => res.write(': ka\n\n'), 20000);
    req.on('close', () => { clearInterval(ka); clients.delete(res); });
    return;
  }
  if (url.pathname === '/cmd' && req.method === 'POST') {
    if (!keyOk(req.headers['x-mood-key'])) { res.writeHead(401).end(); return; }
    if (limited(req.socket.remoteAddress)) { res.writeHead(429).end(); return; }
    let body = '';
    req.on('data', (c) => { body += c; if (body.length > 8192) req.destroy(); });
    req.on('end', () => {
      try { JSON.parse(body); } catch { res.writeHead(400).end(); return; }
      for (const c of clients) c.write(`data: ${body.replace(/\n/g, ' ')}\n\n`);
      res.writeHead(204).end();
    });
    return;
  }
  // statik dosyalar (yalnızca proje kökü altı; node_modules/server/tools gizli)
  let p = decodeURIComponent(url.pathname);
  if (p === '/') p = '/index.html';
  const file = normalize(join(ROOT, p));
  if (!file.startsWith(ROOT) || /[\/](node_modules|server|tools|\.env)/.test(file.slice(ROOT.length))) { res.writeHead(404).end(); return; }
  try {
    const data = await readFile(file);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
    res.end(data);
  } catch { res.writeHead(404).end('bulunamadı'); }
});
server.listen(PORT, () => console.log(`MOOD WORLD röle: http://localhost:${PORT}  (istemci: ${clients.size})`));
