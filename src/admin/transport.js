// Yayın ekranı ↔ yönetim paneli iletişimi.
// 1) Aynı tarayıcı: BroadcastChannel (sunucu gerekmez).
// 2) İkinci cihaz: isteğe bağlı röle sunucusu (server/relay.mjs) — SSE + POST, paylaşılan anahtar.
export class Transport {
  constructor({ role, relay = null, key = '' }) {
    this.role = role; this.relay = relay; this.key = key; this.handlers = [];
    this.status = 'local';
    if ('BroadcastChannel' in globalThis) {
      this.bc = new BroadcastChannel('moodworld');
      this.bc.onmessage = (e) => this.dispatch(e.data);
    }
    if (relay) this.connectRelay();
  }
  onMessage(fn) { this.handlers.push(fn); }
  dispatch(msg) { if (msg && msg.from !== this.role) for (const h of this.handlers) h(msg); }
  send(msg) {
    const m = { ...msg, from: this.role };
    this.bc?.postMessage(m);
    if (this.relay) {
      fetch(`${this.relay}/cmd`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-mood-key': this.key }, body: JSON.stringify(m) })
        .catch(() => this.setStatus('relay-error'));
    }
  }
  connectRelay() {
    const url = `${this.relay}/events?key=${encodeURIComponent(this.key)}`;
    this.es = new EventSource(url);
    this.es.onopen = () => this.setStatus('relay-connected');
    this.es.onerror = () => this.setStatus('relay-reconnecting');
    this.es.onmessage = (e) => { try { this.dispatch(JSON.parse(e.data)); } catch { /* bozuk mesaj yok sayılır */ } };
  }
  setStatus(s) { if (s !== this.status) { this.status = s; this.onStatus?.(s); } }
}
