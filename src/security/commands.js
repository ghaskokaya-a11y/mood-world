// Yönetim komutlarının beyaz liste doğrulaması ve metin temizleme.
import { MOOD_BY_ID } from '../moods/moods.js';
import { GIFTS } from '../events/gifts.js';
import { CHANNELS } from '../audio/audio.js';

export function cleanText(s, max = 24) {
  if (typeof s !== 'string') return '';
  // kontrol karakterlerini ve yön işaretlerini at, boşlukları sadeleştir
  return s.replace(/[\u0000-\u001f\u007f‎‏‪-‮]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
}

const OPS = {
  mood: (c) => MOOD_BY_ID[c.id] && { op: 'mood', id: c.id },
  gift: (c) => GIFTS[c.type] && ['manual', 'test'].includes(c.source) && { op: 'gift', type: c.type, source: c.source, user: cleanText(c.user) },
  comment: (c) => c.source === 'test' && { op: 'comment', source: 'test', user: cleanText(c.user) || 'test_izleyici', text: cleanText(c.text, 80) },
  interact: (c) => ['kedi', 'cay', 'kahve', 'yagmur', 'selam'].includes(c.what) && { op: 'interact', what: c.what },
  vote: (c) => ['start', 'stop', 'enable', 'disable', 'interval'].includes(c.action) && { op: 'vote', action: c.action, interval: clampNum(c.interval, 30, 1800, 180) },
  audio: (c) => (CHANNELS.includes(c.ch) && { op: 'audio', ch: c.ch, on: !!c.on }),
  chvol: (c) => CHANNELS.includes(c.ch) && { op: 'chvol', ch: c.ch, v: clampNum(c.v, 0, 1.5, 1) },
  like: (c) => ({ op: 'like', count: clampNum(c.count, 1, 20, 1) | 0, source: c.source === 'manual' ? 'manual' : 'test' }),
  follow: (c) => ({ op: 'follow', user: cleanText(c.user) || 'yeni_takipci', source: c.source === 'manual' ? 'manual' : 'test' }),
  volume: (c) => ({ op: 'volume', v: clampNum(c.v, 0, 1, 0.8) }),
  rain: (c) => ({ op: 'rain', v: clampNum(c.v, 0, 1, 0.5) }),
  pause: (c) => ({ op: 'pause', on: !!c.on }),
  auto: (c) => ({ op: 'auto', on: !!c.on, minutes: clampNum(c.minutes, 1, 60, 6), pool: c.pool === 'all' ? 'all' : 'core' }),
  ui: (c) => ['show', 'hints', 'logo', 'gifts', 'topPad'].includes(c.key) && { op: 'ui', key: c.key, value: c.key === 'topPad' ? clampNum(c.value, 0, 400, 150) : !!c.value },
  // Topluluk hedefi: yalnızca ücretsiz eylemler (beğeni/takip). Hediye hedefi bilerek YOK (harcama baskısı).
  goal: (c) => ['set', 'add', 'cur', 'clear'].includes(c.action) && { op: 'goal', action: c.action, kind: c.kind === 'follow' ? 'follow' : 'like',
    target: clampNum(c.target, 1, 1000000, 100) | 0, n: clampNum(c.n, -100000, 100000, 0) | 0, v: clampNum(c.v, 0, 1000000, 0) | 0 },
  // Gece/gündüz: auto = Türkiye saatine göre (12.00–17.00 gündüz), day/night = elle sabitle
  period: (c) => ['auto', 'day', 'night'].includes(c.mode) && { op: 'period', mode: c.mode },
  lang: (c) => ['tr', 'en'].includes(c.v) && { op: 'lang', v: c.v },
  promo: () => ({ op: 'promo' }),
  ping: () => ({ op: 'ping' }),
};

function clampNum(v, a, b, d) { const n = Number(v); return Number.isFinite(n) ? Math.max(a, Math.min(b, n)) : d; }

/** @returns {object|null} temizlenmiş komut ya da null (reddedildi) */
export function validateCommand(c) {
  if (!c || typeof c !== 'object' || typeof c.op !== 'string' || !OPS[c.op]) return null;
  return OPS[c.op](c) || null;
}
