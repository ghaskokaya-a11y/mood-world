// Yayın ekranı ↔ yönetim paneli iletişimi.
// 1) Aynı tarayıcı: BroadcastChannel (sunucu gerekmez).
// 2) İkinci cihaz (iPhone yayında, bilgisayar yönetimde): röle sunucusu (server/relay.mjs),
//    SSE + POST, paylaşılan anahtar. Kopmaya karşı: kalp atışı izleme, artan bekleme ile
//    yeniden bağlanma, sayfa öne gelince/ağ dönünce hemen yeniden deneme, gönderilemeyen
//    komutları kuyrukta tutup bağlantı gelince iletme.
// Bu iletişim TikTok'a BAĞLANMAZ; yalnızca sizin cihazlarınız arasında komut taşır.

const STORE = 'moodworld.relay.v1';

/** URL'deki relay/key'i alır, saklar ve adres çubuğundan siler (anahtar yayında görünmesin).
 *  URL'de yoksa ve sayfa aynı röleden açıldıysa saklananı kullanır. */
export function resolveRelay(q = new URLSearchParams(location.search)) {
  let relay = q.get('relay'), key = q.get('key') || '';
  if (q.get('relay') === 'self') relay = location.origin;
  try {
    if (relay && key && q.get('ana') === '1') {
      localStorage.setItem(STORE, JSON.stringify({ relay, key })); // ana ekran kurulumu: adres korunur (çubuk görünmez)
    } else if (relay && key) {
      localStorage.setItem(STORE, JSON.stringify({ relay, key }));
      const u = new URL(location.href); u.searchParams.delete('relay'); u.searchParams.delete('key');
      history.replaceState(null, '', u.pathname + (u.search || '') + u.hash);
    } else if (!relay) {
      const s = JSON.parse(localStorage.getItem(STORE) || 'null');
      if (s && s.relay === location.origin) ({ relay, key } = s);
    }
  } catch { /* depolama kapalı */ }
  return { relay: relay || null, key };
}

/** Anahtarsız açılan yayın ekranı (ör. eski ana ekran simgesi) için eşleştirme.
 *  Yalnızca ev ağındaki röleden açıldıysa çalışır: ekranda 4 haneli kod görünür, bilgisayardaki
 *  panelden aynı kod onaylanınca anahtar bu cihazda saklanır ve sayfa yenilenir. */
export function startPairing() {
  if (!/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname)) return;
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;left:50%;top:18%;transform:translateX(-50%);z-index:5;background:#161a3e;border:2px solid #f3dfa0;border-radius:16px;padding:16px 22px;color:#fff;font:600 17px system-ui,sans-serif;text-align:center;max-width:86vw';
  const go = () => fetch('/pair/request', { method: 'POST', cache: 'no-store' }).then((r) => r.ok ? r.json() : Promise.reject(r.status)).then(({ id, code }) => {
    box.innerHTML = `Panel eşleşmesi<div style="font:800 46px system-ui;color:#f3dfa0;letter-spacing:.12em;margin:6px 0">${code}</div><small style="font-weight:400;opacity:.85">Bilgisayardaki panelde bu kodu onaylayın.</small>`;
    if (!box.isConnected) document.body.appendChild(box);
    const started = Date.now();
    const poll = setInterval(() => {
      if (Date.now() - started > 170000) { clearInterval(poll); go(); return; } // süre doldu: yeni kod
      fetch(`/pair/poll?id=${id}`, { cache: 'no-store' }).then((r) => r.ok ? r.json() : null).then((j) => {
        if (j?.status !== 'ok') return;
        clearInterval(poll);
        try { localStorage.setItem(STORE, JSON.stringify({ relay: location.origin, key: j.key })); } catch { /* depolama kapalı */ }
        location.reload();
      }).catch(() => {});
    }, 2000);
  }).catch(() => setTimeout(go, 10000));
  go();
}

export class Transport {
  constructor({ role, relay = null, key = '' }) {
    this.role = role; this.relay = relay; this.key = key; this.handlers = [];
    this.status = 'local'; this.queue = []; this.backoff = 1000; this.lastSeen = 0; this.reconnects = 0;
    if ('BroadcastChannel' in globalThis) {
      this.bc = new BroadcastChannel('moodworld');
      this.bc.onmessage = (e) => this.dispatch(e.data);
    }
    if (relay) {
      this.connectRelay();
      // gözcü: 30 sn sinyal yoksa ya da bağlantı kapandıysa yeniden bağlan
      this.watch = setInterval(() => {
        const dead = !this.es || this.es.readyState === 2 || Date.now() - this.lastSeen > 30000;
        if (dead && !this.pending) this.scheduleReconnect();
      }, 5000);
      addEventListener('online', () => this.reconnectNow());
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && this.status !== 'relay-connected') this.reconnectNow(); });
    }
  }
  onMessage(fn) { this.handlers.push(fn); }
  dispatch(msg) { if (msg && msg.from !== this.role) for (const h of this.handlers) h(msg); }
  send(msg) {
    const m = { ...msg, from: this.role };
    this.bc?.postMessage(m);
    if (this.relay) this.post(m);
  }
  post(m) {
    return fetch(`${this.relay}/cmd`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-mood-key': this.key }, body: JSON.stringify(m), cache: 'no-store' })
      .then((r) => { if (!r.ok) throw new Error(r.status); })
      .catch(() => {
        // durum mesajları her saniye yenilenir, kuyruğa alınmaz; komutlar alınır (en fazla 30)
        if (m.kind === 'cmd' && !m._q) { this.queue.push({ ...m, _q: Date.now() }); if (this.queue.length > 30) this.queue.shift(); }
        else if (m._q && Date.now() - m._q < 60000) this.queue.push(m);
        this.setStatus('relay-reconnecting'); this.scheduleReconnect();
      });
  }
  // Bağlantı gelince kuyruğu 3 sn sonra gönder (karşı cihaz da yeniden bağlanabilsin); 60 sn'den eski komutlar atılır
  flush() {
    clearTimeout(this.flushT);
    this.flushT = setTimeout(() => { const q = this.queue.splice(0).filter((m) => Date.now() - m._q < 60000); for (const m of q) this.post(m); }, 3000);
  }
  connectRelay() {
    try { this.es?.close(); } catch { /* yok */ }
    const url = `${this.relay}/events?key=${encodeURIComponent(this.key)}&r=${Date.now()}`;
    this.es = new EventSource(url);
    this.lastSeen = Date.now();
    this.es.onopen = () => { this.lastSeen = Date.now(); this.backoff = 1000; this.setStatus('relay-connected'); this.flush(); };
    this.es.onerror = () => { this.setStatus('relay-reconnecting'); };
    this.es.onmessage = (e) => {
      this.lastSeen = Date.now();
      try { const m = JSON.parse(e.data); if (m.kind !== 'hb') this.dispatch(m); } catch { /* bozuk mesaj yok sayılır */ }
    };
  }
  scheduleReconnect() {
    if (this.pending) return;
    const wait = this.backoff;
    this.backoff = Math.min(30000, this.backoff * 2);
    this.pending = setTimeout(() => { this.pending = null; this.reconnects++; this.connectRelay(); }, wait);
  }
  reconnectNow() { clearTimeout(this.pending); this.pending = null; this.backoff = 1000; this.reconnects++; this.connectRelay(); }
  setStatus(s) { if (s !== this.status) { this.status = s; this.onStatus?.(s); } }
}
