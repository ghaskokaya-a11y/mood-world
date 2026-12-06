// Yayın ekranı (index.html) giriş noktası.
import { W, H } from './engine/util.js';
import { createStage } from './engine/stage.js';
import { MOODS, MOOD_BY_ID, CORE_MOODS, SHOW_MOODS, DAY_MOODS, setOf, isDayMood, periodAt, turkeyHour } from './moods/moods.js';
import { AudioEngine } from './audio/audio.js';
import { EventBus, makeEvent } from './events/bus.js';
import { Voting, parseComment } from './voting/voting.js';
import { Transport, resolveRelay, startPairing } from './admin/transport.js';
import { validateCommand } from './security/commands.js';
import { SessionStats } from './analytics/session.js';
import { drivePromo, drawPromoOverlay, PROMO_LEN } from './moods/promo.js';
import { T } from './localization/strings.js';

const q = new URLSearchParams(location.search);
const PREVIEW = q.has('preview');
const PROMO = q.has('promo');
// Masaüstü yayın modu (TikTok LIVE Studio pencere yakalama): imleç gizli, tarayıcı izin verirse dokunmadan başlar.
const STREAM = q.has('yayin');
if (STREAM) document.documentElement.classList.add('yayin');
const lang = q.get('lang') === 'en' ? 'en' : 'tr';
const FPS = 30;
const DPR_CAP = Number(q.get('dpr')) || (STREAM ? 2 : 1.5); // pil/işlemci için düşük tutulur

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d', { alpha: false });
/* ---------- Gece / gündüz (☀️ öğlen yayını) ----------
   auto: Türkiye saatine göre 12.00–17.00 gündüz modları, geri kalanı gece modları.
   Geçiş yalnızca saat sınırında olur (12.00 ve 17.00); arada elle seçilen mod korunur.
   day / night: panelden elle sabitlenir. URL: ?period=day|night|auto */
let periodMode = ['auto', 'day', 'night'].includes(q.get('period')) ? q.get('period') : 'auto';
const wantPeriod = () => (periodMode === 'auto' ? periodAt() : periodMode);
let lastPeriod = wantPeriod();
const qMood = MOOD_BY_ID[q.get('mood')] ? q.get('mood') : null;
const remembered = { day: DAY_MOODS[0], night: SHOW_MOODS[0] }; // her dönemin son modu (dönüşte oradan devam)
if (qMood) remembered[isDayMood(qMood) ? 'day' : 'night'] = qMood;
const stage = createStage({ mood: PREVIEW ? (qMood || 'dusunce') : remembered[lastPeriod], lang });
const audio = new AudioEngine();
// Kanal seviyeleri (yönetimden ayarlanan) bu cihazda saklanır; sayfa yenilense de korunur.
const MIX = 'moodworld.mix.v1';
if (!PREVIEW) try { for (const [ch, v] of Object.entries(JSON.parse(localStorage.getItem(MIX) || '{}'))) audio.setVolume(ch, v); } catch { /* depolama yok */ }
const stats = new SessionStats();
const bus = new EventBus(); // verifyReal yok → 'real' olaylar reddedilir (yetkili bağlayıcı yok)
const transport = new Transport({ role: PREVIEW ? 'preview' : 'stage', ...resolveRelay(q) });
if (!transport.relay && !PREVIEW && !PROMO) startPairing(); // anahtarsız açıldıysa panelden eşleştir
let auto = { on: !PREVIEW && q.get('auto') !== '0', minutes: 3, pool: 'core', left: 3 * 60 }; // yayındaki 5 mod her 3 dk'da sırayla değişir
const cooldowns = {};
const errors = [];

stats.mood(stage.state.moodId);

/* ---------- Boyutlandırma (9:16, letterbox) ---------- */
// Uzun telefon ekranlarında (iPhone 19,5:9) siyah şerit yerine sahne dikeyde uzatılır:
// 1080×1920 kompozisyon ortada kalır, üst/alt boşluğu duvar ve zemin doldurur.
const LETTERBOX = q.has('letterbox');
function resize() {
  const vw = innerWidth, vh = innerHeight;
  const fill = !LETTERBOX && !PROMO && vh / vw > H / W + 0.01;
  const scale = fill ? vw / W : Math.min(vw / W, vh / H);
  const cssW = Math.round(W * scale), cssH = fill ? vh : Math.round(H * scale);
  canvas._oy = fill ? (vh / scale - H) / 2 : 0;
  const dpr = Math.min(devicePixelRatio || 1, DPR_CAP);
  canvas.style.width = cssW + 'px'; canvas.style.height = cssH + 'px';
  canvas.width = Math.round(cssW * dpr); canvas.height = Math.round(cssH * dpr);
  canvas._k = canvas.width / W;
}
addEventListener('resize', resize); resize();

/* ---------- Mod değiştirme (tek yol) ---------- */
function changeMood(id, source = 'manual') {
  const r = bus.emit(makeEvent('MOOD_CHANGE', { id }, source));
  return r.ok;
}
bus.on('MOOD_CHANGE', (e) => {
  if (stage.setMood(e.payload.id)) {
    stats.mood(e.payload.id);
    audio.setMoodLevels(MOOD_BY_ID[e.payload.id].audio);
    auto.left = auto.minutes * 60;
    remembered[isDayMood(e.payload.id) ? 'day' : 'night'] = e.payload.id;
  }
});
bus.on('GIFT_ANIMATION', (e) => {
  stage.gift(e.payload.type, { user: e.payload.user, source: e.source });
  stats.gift(e.payload.type, e.source);
  audio.sfx('gift');
});
bus.on('CAT_INTERACTION', (e) => {
  if (stage.interact(e.payload.what, { user: e.payload.user, source: e.source })) {
    stats.interact(e.payload.what);
    if (e.payload.what === 'cay') audio.sfx('glass');
  }
});
bus.on('COMMENT_RECEIVED', (e) => {
  stats.comment(e.source);
  const user = e.payload.user;
  const cmd = parseComment(e.payload.text);
  if (!cmd) return;
  if (cmd.kind === 'vote' || cmd.kind === 'voteMood') {
    bus.emit(makeEvent('VOTE_RECEIVED', { user, option: cmd.option ?? cmd.mood }, e.source));
  } else if (cmd.kind === 'mood') {
    if (voting.active && !voting.active.closed) bus.emit(makeEvent('VOTE_RECEIVED', { user, option: cmd.mood }, e.source));
    else voting.request(cmd.mood);
  } else if (cmd.kind === 'interact') {
    const now = performance.now();
    if ((cooldowns[cmd.what] || 0) > now) return; // herkes için eşit, kısa bekleme
    cooldowns[cmd.what] = now + 15000;
    bus.emit(makeEvent('CAT_INTERACTION', { what: cmd.what, user }, e.source));
  }
});
bus.on('LIKE_RECEIVED', (e) => { stage.like({ source: e.source }); stats.like?.(e.source); likeSfx(); });
bus.on('FOLLOW_RECEIVED', (e) => { stage.follow({ user: e.payload.user, source: e.source }); stats.follow?.(e.source); audio.sfx('follow'); });
let lastLikeSfx = 0;
function likeSfx() { const n = performance.now(); if (n - lastLikeSfx > 1500) { lastLikeSfx = n; audio.sfx('like'); } } // ses spam'i yok
bus.on('VOTE_RECEIVED', (e) => { if (voting.vote(e.payload.user, e.payload.option)) { stats.vote(e.payload.user); } });

/** Dönem değişince o dönemin son moduna yumuşak perdeyle geç. */
function applyPeriod(p, source = 'auto') {
  lastPeriod = p;
  if ((p === 'day') !== isDayMood(stage.state.moodId)) changeMood(remembered[p], source);
}
if (!PREVIEW && !PROMO) setInterval(() => { if (periodMode === 'auto' && periodAt() !== lastPeriod) applyPeriod(periodAt()); }, 15000);

/* ---------- Oylama ---------- */
const voting = new Voting({
  pool: SHOW_MOODS,
  interval: Number(q.get('voteEvery')) || 180, duration: 30,
  onChange: (v) => stage.setVote(v),
  onResult: (id) => { audio.sfx('vote'); setTimeout(() => changeMood(id, 'auto'), 1500); },
});
voting.enabled = false; // yayında mod 1–5 numarayla seçilir; oylama panelden istenirse açılır

/* ---------- Yönetim komutları ---------- */
transport.onMessage((msg) => {
  // Önizleme, asıl yayın ekranının durumunu yansıtır (oylama sonucu vb. farklılaşmasın)
  if (PREVIEW && msg.kind === 'status' && msg.from === 'stage') {
    if (msg.mood !== stage.state.moodId) stage.setMood(msg.mood);
    stage.setVote(msg.vote); stage.setPaused(msg.paused); return;
  }
  if (msg.kind !== 'cmd') return;
  if (PREVIEW && ['promo', 'pause', 'vote'].includes(msg.cmd?.op)) return;
  const c = validateCommand(msg.cmd);
  if (!c) { logError('reddedilen komut'); return; }
  switch (c.op) {
    case 'mood': voting.closeWith(c.id); changeMood(c.id, 'manual'); break;
    case 'gift': bus.emit(makeEvent('GIFT_ANIMATION', { type: c.type, user: c.user }, c.source)); break;
    case 'comment': bus.emit(makeEvent('COMMENT_RECEIVED', { user: c.user, text: c.text }, 'test')); break;
    case 'interact': bus.emit(makeEvent('CAT_INTERACTION', { what: c.what }, 'manual')); break;
    case 'vote':
      if (c.action === 'start') voting.start(stage.state.moodId);
      else if (c.action === 'stop') voting.stop();
      else if (c.action === 'enable') voting.enabled = true;
      else if (c.action === 'disable') { voting.enabled = false; voting.stop(); }
      else if (c.action === 'interval') { voting.interval = c.interval; voting.untilNext = Math.min(voting.untilNext, c.interval); }
      break;
    case 'audio': audio.setEnabled(c.ch, c.on); break;
    case 'chvol': audio.setVolume(c.ch, c.v); if (!PREVIEW) try { localStorage.setItem(MIX, JSON.stringify({ ...JSON.parse(localStorage.getItem(MIX) || '{}'), [c.ch]: c.v })); } catch { /* depolama yok */ } break;
    case 'like': for (let i = 0; i < c.count; i++) bus.emit(makeEvent('LIKE_RECEIVED', {}, c.source)); break;
    case 'follow': bus.emit(makeEvent('FOLLOW_RECEIVED', { user: c.user }, c.source)); break;
    case 'volume': audio.setMaster(c.v); break;
    case 'rain': stage.state.overrides.rain = { v: c.v, until: stage.state.t + 3600 }; break;
    case 'pause': stage.setPaused(c.on); if (c.on) audio.setMaster(0); else audio.setMaster(audio.master || 0.8); break;
    case 'auto': auto = { on: c.on, minutes: c.minutes, pool: c.pool, left: c.minutes * 60 }; break;
    case 'ui': stage.state.ui[c.key] = c.value; break;
    case 'goal': stage.goal(c); break;
    case 'period': periodMode = c.mode; applyPeriod(wantPeriod(), 'manual'); sendStatus(); break;
    case 'lang': stage.state.lang = c.v; break;
    case 'promo': location.search = '?promo=1'; break;
    case 'ping': sendStatus(); break;
  }
});
function logError(m) { errors.push({ ts: Date.now(), m }); if (errors.length > 50) errors.shift(); stats.errors++; }
addEventListener('error', (e) => logError(e.message));

function sendStatus() {
  if (PREVIEW) return;
  transport.send({
    kind: 'status', mood: stage.state.moodId, fps: Math.round(fpsAvg), paused: stage.state.paused,
    vote: voting.view(), voteEnabled: voting.enabled, nextVote: Math.round(voting.untilNext), auto,
    period: isDayMood(stage.state.moodId) ? 'day' : 'night', periodMode, trHour: turkeyHour(),
    audioStarted: audio.started, audioEnabled: audio.enabled, audioVolume: audio.volume, likes: stage.state.likes, connection: transport.status,
    realConnector: 'yok (yetkili TikTok olay erişimi bulunmuyor)', bus: bus.stats, stats: stats.summary(),
    errors: [...errors.slice(-10), ...bus.log.slice(-10).map((l) => ({ ts: l.ts, m: l.msg }))],
  });
}
setInterval(sendStatus, 1000);

/* ---------- Başlatma (iOS ses izni için dokunuş) ---------- */
const startEl = document.getElementById('start');
async function begin() {
  startEl?.remove();
  if (!PREVIEW) {
    await audio.start();
    audio.setMoodLevels(MOOD_BY_ID[stage.state.moodId].audio);
    try { await navigator.wakeLock?.request('screen'); } catch { /* desteklenmiyor */ }
    try { if (q.has('fs')) await document.documentElement.requestFullscreen?.(); } catch { /* iOS Safari'de yok */ }
  }
  if (PROMO) promoStart = performance.now();
}
if (PREVIEW) { startEl?.remove(); }
else {
  startEl.querySelector('span').textContent = T(lang, 'tap'); startEl.addEventListener('pointerup', begin, { once: true });
  // Yayın modunda: tarayıcı otomatik sese izin veriyorsa (yayin-penceresi.cmd bu izinle açar) dokunmadan başla
  if (STREAM) audio.start().then(() => { if (audio.ctx?.state === 'running') begin(); }).catch(() => {});
}
document.addEventListener('visibilitychange', async () => {
  if (document.visibilityState === 'visible') { try { await navigator.wakeLock?.request('screen'); } catch {} }
});

/* ---------- Dokunma: karaktere/kediye dokununca ufak tepki ---------- */
canvas.addEventListener('pointerup', (e) => {
  if (!audio.started) return;
  const r = canvas.getBoundingClientRect();
  const x = ((e.clientX - r.left) / r.width) * W, y = ((e.clientY - r.top) / r.height) * H;
  const cat = stage.state.cat;
  if (Math.hypot(x - cat.x, y - (cat.y + 110 - 60)) < 140) bus.emit(makeEvent('CAT_INTERACTION', { what: 'kedi' }, 'manual'));
});

/* ---------- Klavye (masaüstü testleri) ---------- */
addEventListener('keydown', (e) => {
  const i = '1234567890'.indexOf(e.key);
  if (i >= 0) changeMood(MOODS[e.shiftKey ? i + 10 : i]?.id, 'manual');
  if (e.key === 'v') voting.start(stage.state.moodId);
  if (e.key === 'p') stage.setPaused(!stage.state.paused);
});

/* ---------- Ana döngü: 30 FPS sınırı, gizliyken durur ---------- */
let last = performance.now(), acc = 0, fpsAvg = FPS, promoStart = null;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now; acc += dt;
  if (acc < 1 / FPS - 0.002) return;
  const step = Math.min(acc, 0.1); acc = 0;
  fpsAvg = fpsAvg * 0.9 + (1 / step) * 0.1;
  if (PROMO && promoStart != null) {
    const pt = (now - promoStart) / 1000;
    if (pt < PROMO_LEN) drivePromo(stage, pt);
  }
  voting.tick(step, stage.state.moodId);
  if (auto.on && !voting.active && !stage.state.paused) {
    auto.left -= step;
    if (auto.left <= 0) {
      const pool = auto.pool === 'all' && !isDayMood(stage.state.moodId) ? MOODS.map((m) => m.id) : setOf(stage.state.moodId); // gündüzde 5 gündüz modu döner
      const next = pool[(pool.indexOf(stage.state.moodId) + 1) % pool.length];
      changeMood(next, 'auto');
      auto.left = auto.minutes * 60;
    }
  }
  stage.update(step);
  const k = canvas._k;
  ctx.setTransform(k, 0, 0, k, 0, (canvas._oy || 0) * k);
  stage.render(ctx);
  if (PROMO && promoStart != null) drawPromoOverlay(ctx, (now - promoStart) / 1000);
}
requestAnimationFrame(frame);

addEventListener('pagehide', () => stats.save());

if ('serviceWorker' in navigator && !PREVIEW && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js').catch(() => logError('service worker kaydedilemedi'));
}

// Hata ayıklama için (tarayıcı konsolu)
globalThis.moodWorld = { stage, voting, bus, audio, stats, changeMood };
