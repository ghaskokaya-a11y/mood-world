// Ücretsiz mod oylaması: her N saniyede bir başlar, izleyici başına 1 oy.
// Hediyeler oylamayı ETKİLEMEZ (bu modül hediye bilgisini hiç almaz).
import { MOODS, MOOD_BY_ID } from '../moods/moods.js';

export const COMMAND_TO_MOOD = { dusunce: 'dusunce', uyku: 'uyku', yalnizlik: 'yalnizlik', huzur: 'huzur', hayal: 'hayal' };
export const INTERACTIONS = ['kedi', 'cay', 'kahve', 'yagmur', 'selam'];

/** Yorumu komuta çevir. Türkçe karakterleri sadeleştirir: "!Düşünce" → dusunce */
export function parseComment(text) {
  if (typeof text !== 'string') return null;
  const t = text.trim().toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c');
  const m = t.match(/^!\s*([a-z0-9]+)(?:\s+([a-z0-9]+))?/);
  if (!m) return null;
  const [, cmd, arg] = m;
  if (/^[1-9]$/.test(cmd)) return { kind: 'vote', option: Number(cmd) };
  if (cmd === 'oyla') {
    if (arg && /^[1-9]$/.test(arg)) return { kind: 'vote', option: Number(arg) };
    if (arg && COMMAND_TO_MOOD[arg]) return { kind: 'voteMood', mood: COMMAND_TO_MOOD[arg] };
    return { kind: 'voteHelp' };
  }
  if (COMMAND_TO_MOOD[cmd]) return { kind: 'mood', mood: COMMAND_TO_MOOD[cmd] };
  if (MOOD_BY_ID[cmd]) return { kind: 'mood', mood: cmd };
  if (INTERACTIONS.includes(cmd)) return { kind: 'interact', what: cmd };
  return null;
}

export class Voting {
  constructor({ interval = 180, duration = 30, pool = null, onChange = () => {}, onResult = () => {}, rand = Math.random } = {}) {
    Object.assign(this, { interval, duration, onChange, onResult, rand });
    this.pool = pool ?? MOODS.map((m) => m.id);
    this.enabled = true; this.active = null; this.untilNext = interval;
    this.requests = new Map(); // mood → öneri sayısı (oylama dışında gelen !mod yorumları)
    this.totalVotes = 0; this.history = [];
  }
  tick(dt, currentMood) {
    if (!this.enabled) return;
    if (this.active) {
      this.active.remaining -= dt;
      if (!this.active.closed && this.active.remaining <= 0) this.close();
      else if (this.active.closed && this.active.remaining <= -4) { this.active = null; this.untilNext = this.interval; this.onChange(null); }
      else this.onChange(this.view());
      return;
    }
    this.untilNext -= dt;
    if (this.untilNext <= 0) this.start(currentMood);
  }
  start(currentMood) {
    const ranked = [...this.requests.entries()].filter(([id]) => id !== currentMood && this.pool.includes(id)).sort((a, b) => b[1] - a[1]).map(([id]) => id);
    const rest = this.pool.filter((id) => id !== currentMood && !ranked.includes(id));
    for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(this.rand() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
    const ids = [...ranked.slice(0, 2), ...rest].slice(0, 3);
    this.active = { options: ids.map((id) => ({ id, count: 0 })), voters: new Set(), remaining: this.duration, duration: this.duration, closed: false, winner: null };
    this.requests.clear();
    this.onChange(this.view());
  }
  /** @returns {boolean} oy kabul edildi mi */
  vote(userId, optionNumberOrMood) {
    const a = this.active;
    if (!a || a.closed || !userId) return false;
    if (a.voters.has(userId)) return false; // 1 kişi = 1 oy
    const idx = typeof optionNumberOrMood === 'number' ? optionNumberOrMood - 1 : a.options.findIndex((o) => o.id === optionNumberOrMood);
    if (idx < 0 || idx >= a.options.length) return false;
    a.voters.add(userId); a.options[idx].count++; this.totalVotes++;
    this.onChange(this.view());
    return true;
  }
  request(mood) { if (this.active && !this.active.closed) return false; this.requests.set(mood, (this.requests.get(mood) ?? 0) + 1); return true; }
  close() {
    const a = this.active; if (!a) return;
    const max = Math.max(...a.options.map((o) => o.count));
    // eşitlikte ilk seçenek (öngörülebilir, rastgele değil)
    a.winner = max > 0 ? a.options.find((o) => o.count === max).id : null;
    a.closed = true; a.remaining = 0;
    this.history.push({ ts: Date.now(), options: a.options.map((o) => ({ ...o })), winner: a.winner });
    this.onChange(this.view());
    if (a.winner) this.onResult(a.winner);
  }
  /** Yayıncı sonucu yorumlara bakarak elle seçer (gerçek yorum bağlantısı olmadığında). */
  closeWith(id) {
    const a = this.active; if (!a || a.closed || !a.options.some((o) => o.id === id)) return false;
    a.closed = true; a.remaining = 0; a.winner = id; a.manual = true;
    this.history.push({ ts: Date.now(), options: a.options.map((o) => ({ ...o })), winner: id, manual: true });
    this.onChange(this.view()); return true;
  }
  stop() { this.active = null; this.untilNext = this.interval; this.onChange(null); }
  view() { const a = this.active; return a && { options: a.options.map((o) => ({ ...o })), remaining: Math.max(0, a.remaining), duration: a.duration, closed: a.closed, winner: a.winner }; }
}
