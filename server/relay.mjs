// İSTEĞE BAĞLI röle sunucusu: ikinci cihazdan (ör. eski telefon/tablet) yönetim için.
// Bağımlılık yok (yalnızca Node.js). Statik dosyaları sunar + SSE yayın kanalı + POST komut.
//   MOOD_KEY=gizli-anahtar PORT=8787 node server/relay.mjs
// Yayın ekranı:  https://SUNUCU/index.html?relay=https://SUNUCU&key=gizli-anahtar
// Yönetim:       https://SUNUCU/admin.html?relay=https://SUNUCU&key=gizli-anahtar
// Not: Bu sunucu TikTok'a BAĞLANMAZ; yalnızca sizin iki cihazınız arasında komut taşır.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { timingSafeEqual, randomBytes, randomInt } from 'node:crypto';
import { networkInterfaces } from 'node:os';

const ROOT = resolve(new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const PORT = Number(process.env.PORT) || 8787;
const KEY = process.env.MOOD_KEY || '';
if (KEY.length < 12) { console.error('MOOD_KEY ortam değişkeni en az 12 karakter olmalı.'); process.exit(1); }

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json',
  '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.mp4': 'video/mp4', '.md': 'text/plain; charset=utf-8' };
const clients = new Set();
// Yalnızca ev ağı adresleri (sanal adaptörler: VirtualBox/WSL/Hyper-V genelde 172.x/192.168.56.x)
const lanIps = () => Object.entries(networkInterfaces())
  .filter(([n]) => !/vEthernet|VirtualBox|VMware|WSL|Loopback/i.test(n))
  .flatMap(([, l]) => l).filter((i) => i && i.family === 'IPv4' && !i.internal).map((i) => i.address);
const hits = new Map(); // basit hız sınırı: IP başına dakikada 600 komut
const pairs = new Map(); // eşleştirme istekleri: id → { code, ip, ts, ok } (3 dk geçerli)
const prunePairs = () => { const now = Date.now(); for (const [id, p] of pairs) if (now - p.ts > 180000) pairs.delete(id); };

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
  // başka cihazdan gelen sayfa isteklerini göster (telefonun ulaşıp ulaşmadığını görmek için; anahtar yazılmaz)
  const ra = req.socket.remoteAddress || '';
  if (!/^(::1|127\.|::ffff:127\.)/.test(ra) && url.pathname !== '/cmd' && url.pathname !== '/pair/poll') console.log(`[${new Date().toLocaleTimeString('tr-TR')}] istek ${ra} ${url.pathname}`);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  if (url.pathname === '/events') {
    if (!keyOk(url.searchParams.get('key'))) { res.writeHead(401).end(); return; }
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', connection: 'keep-alive' });
    res.write('retry: 2000\n\n');
    clients.add(res);
    // kalp atışı: istemci 30 sn sinyal alamazsa kendini yeniden bağlar
    const hb = () => res.write('data: {"kind":"hb"}\n\n');
    hb(); const ka = setInterval(hb, 10000);
    const who = req.socket.remoteAddress, now = () => new Date().toLocaleTimeString('tr-TR');
    console.log(`[${now()}] bağlandı: ${who} (toplam ${clients.size})`);
    req.on('close', () => { clearInterval(ka); clients.delete(res); console.log(`[${now()}] ayrıldı: ${who} (toplam ${clients.size})`); });
    return;
  }
  if (url.pathname === '/info') { // panelin iPhone adresini gösterebilmesi için (anahtar gerekir)
    if (!keyOk(req.headers['x-mood-key'])) { res.writeHead(401).end(); return; }
    res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
    res.end(JSON.stringify({ port: PORT, ips: lanIps(), clients: clients.size }));
    return;
  }
  // Eşleştirme: anahtarı olmayan yayın ekranı (ör. eski ana ekran simgesi) 4 haneli kod gösterir;
  // anahtar ancak bilgisayardaki panelden (anahtarla) aynı kod onaylanınca o sayfaya verilir.
  if (url.pathname === '/pair/request' && req.method === 'POST') {
    if (limited(ra)) { res.writeHead(429).end(); return; }
    prunePairs();
    if (pairs.size >= 5) { res.writeHead(429).end(); return; }
    const id = randomBytes(16).toString('hex'), code = String(randomInt(1000, 10000));
    pairs.set(id, { code, ip: ra.replace(/^::ffff:/, ''), ts: Date.now(), ok: false });
    console.log(`[${new Date().toLocaleTimeString('tr-TR')}] eşleşme isteği: ${ra} kod ${code}`);
    res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify({ id, code }));
    return;
  }
  if (url.pathname === '/pair/poll') {
    prunePairs();
    const p = pairs.get(url.searchParams.get('id') || '');
    if (!p) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
    if (p.ok) { pairs.delete(url.searchParams.get('id')); res.end(JSON.stringify({ status: 'ok', key: KEY })); }
    else res.end(JSON.stringify({ status: 'pending' }));
    return;
  }
  if (url.pathname === '/pair/list') {
    if (!keyOk(req.headers['x-mood-key'])) { res.writeHead(401).end(); return; }
    prunePairs();
    res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
    res.end(JSON.stringify([...pairs.values()].filter((p) => !p.ok).map((p) => ({ code: p.code, ip: p.ip }))));
    return;
  }
  if (url.pathname === '/pair/approve' && req.method === 'POST') {
    if (!keyOk(req.headers['x-mood-key'])) { res.writeHead(401).end(); return; }
    const code = url.searchParams.get('code');
    let n = 0; for (const p of pairs.values()) if (p.code === code && !p.ok) { p.ok = true; n++; }
    console.log(`[${new Date().toLocaleTimeString('tr-TR')}] eşleşme onaylandı: kod ${code} (${n})`);
    res.writeHead(n ? 204 : 404).end();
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
  if (!file.startsWith(ROOT) || /[\\/](node_modules|server|tools|dist|\.)/i.test(file.slice(ROOT.length))) { res.writeHead(404).end(); return; }
  try {
    const data = await readFile(file);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' });
    res.end(data);
  } catch { res.writeHead(404).end('bulunamadı'); }
});
server.listen(PORT, process.env.HOST || '0.0.0.0', () => {
  const ips = lanIps();
  console.log("MOOD WORLD röle çalışıyor. TikTok'a bağlanmaz; yalnızca sizin cihazlarınız arasında komut taşır.");
  console.log(`  Bilgisayar paneli   : http://localhost:${PORT}/admin.html?relay=self&key=${KEY}`);
  for (const ip of ips) console.log(`  iPhone (aynı Wi-Fi): http://${ip}:${PORT}/?relay=self&key=${KEY}`);
});
