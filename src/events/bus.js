// Olay yönetimi: benzersiz kimlik, zaman damgası, kaynak doğrulaması, tekrar işleme koruması.
// Kaynaklar: 'real' (yalnızca yetkili bağlayıcıdan), 'manual' (yayıncı elle), 'test' (simülasyon), 'auto' (otomatik döngü).
export const EVENT_TYPES = [
  'MOOD_CHANGE', 'COMMENT_RECEIVED', 'VOTE_RECEIVED', 'GIFT_RECEIVED', 'GIFT_ANIMATION',
  'CAT_INTERACTION', 'LIKE_RECEIVED', 'FOLLOW_RECEIVED', 'ATMOSPHERE_CHANGE', 'CONNECTION_LOST', 'CONNECTION_RESTORED',
];
export const SOURCES = ['real', 'manual', 'test', 'auto'];
const MAX_AGE_MS = 5 * 60 * 1000;

export function makeEvent(type, payload = {}, source = 'manual') {
  const rnd = (globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2) + Date.now().toString(36));
  return { id: `${source}-${rnd}`, type, ts: Date.now(), source, payload };
}

export class EventBus {
  /** @param {{ verifyReal?: (e:any)=>boolean, maxSeen?: number }} opts */
  constructor(opts = {}) {
    this.handlers = new Map();
    this.seen = new Map(); // id → ts (LRU)
    this.maxSeen = opts.maxSeen ?? 5000;
    // Gerçek olay doğrulayıcısı: yetkili bir bağlayıcı yoksa 'real' olaylar REDDEDİLİR.
    this.verifyReal = opts.verifyReal ?? (() => false);
    this.stats = { accepted: 0, duplicate: 0, rejected: 0, bySource: { real: 0, manual: 0, test: 0, auto: 0 } };
    this.log = [];
  }
  on(type, fn) { (this.handlers.get(type) ?? this.handlers.set(type, []).get(type)).push(fn); return () => this.off(type, fn); }
  off(type, fn) { const a = this.handlers.get(type); if (a) this.handlers.set(type, a.filter((f) => f !== fn)); }

  /** @returns {{ok:boolean, reason?:string}} */
  emit(e) {
    const why = this.validate(e);
    if (why) { this.stats.rejected++; this.record('error', `${why}: ${e?.type ?? '?'} (${e?.id ?? '-'})`); return { ok: false, reason: why }; }
    if (this.seen.has(e.id)) { this.stats.duplicate++; return { ok: false, reason: 'duplicate' }; }
    this.seen.set(e.id, e.ts);
    if (this.seen.size > this.maxSeen) this.seen.delete(this.seen.keys().next().value);
    this.stats.accepted++; this.stats.bySource[e.source]++;
    for (const fn of [...(this.handlers.get(e.type) ?? []), ...(this.handlers.get('*') ?? [])]) {
      try { fn(e); } catch (err) { this.record('error', `handler ${e.type}: ${err.message}`); }
    }
    return { ok: true };
  }

  validate(e) {
    if (!e || typeof e !== 'object') return 'invalid';
    if (typeof e.id !== 'string' || e.id.length < 6 || e.id.length > 120) return 'bad-id';
    if (!EVENT_TYPES.includes(e.type)) return 'bad-type';
    if (!SOURCES.includes(e.source)) return 'bad-source';
    if (typeof e.ts !== 'number' || Math.abs(Date.now() - e.ts) > MAX_AGE_MS) return 'stale';
    if (!e.id.startsWith(e.source + '-')) return 'source-mismatch';
    if (e.source === 'real' && !this.verifyReal(e)) return 'unverified-real';
    return null;
  }

  record(level, msg) {
    this.log.push({ level, msg, ts: Date.now() });
    if (this.log.length > 200) this.log.shift();
  }
}
