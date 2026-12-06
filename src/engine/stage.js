// Sahne yönetmeni: mod geçişleri, poz çapraz geçişi, kedi, hediye animasyonları,
// yorum etkileşimleri, oylama paneli ve tuval üstü arayüz. DOM kullanmaz.
import { W, H, TAU, clamp, lerp, smooth, approach, rgb, roundRect, hash } from './util.js';
import * as Room from '../scenes/room.js';
import * as Day from '../scenes/day.js';
import { POSES } from '../characters/hero.js';
import { createCat, updateCat, drawCat, drawKitten } from '../characters/cat.js';
import { drawPuppy } from '../characters/dog.js';
import * as FX from '../animations/effects.js';
import { MOODS, MOOD_BY_ID, FX_KEYS, SHOW_MOODS, showNum, MOOD_LINES, setOf, isDayMood } from '../moods/moods.js';
import { GIFTS } from '../events/gifts.js';
import { paletteOf, thanksText, moodReaction } from '../events/giftMood.js';
import { T } from '../localization/strings.js';

const SHIFT = 110;
const POS = { lie: { x: 200, y: 1236 }, sit: { x: 470, y: 1030 }, back: { x: 370, y: 1050 } };
const HEAD = { lie: { x: 225, y: 1150 }, sit: { x: 470, y: 900 }, back: { x: 370, y: 930 } };
const POSE_FADE = 1.3;

export function createStage(opts = {}) {
  const first = MOOD_BY_ID[opts.mood || 'dusunce'];
  const s = {
    t: 0, lang: opts.lang || 'tr', moodId: first.id, moodStart: 0,
    pose: first.pose, poseOld: null, poseT: 1,
    env: structuredCloneEnv(first.env), fx: { ...first.fx }, face: { ...first.face }, lying: first.pose === 'lie' ? 1 : 0,
    cat: createCat(), catDelayUntil: 0,
    transients: [], toasts: [], overrides: {},
    vote: null, paused: false, pauseA: 0,
    ui: { show: true, topPad: opts.topPad ?? 150, hints: true, logo: true, gifts: true, subtitle: null },
    sceneId: sceneOf(first.id), sceneSwap: null,
    rainBoost: 0, fps: 0, camera: { zoom: 1, x: W / 2, y: H / 2 }, likes: 0,
  };
  applyCatTarget(s, first, 0);
  return {
    state: s,
    setMood: (id) => setMood(s, id),
    gift: (type, meta) => triggerGift(s, type, meta),
    interact: (kind, meta) => interact(s, kind, meta),
    toast: (text, meta) => pushToast(s, text, meta),
    like: (meta) => like(s, meta),
    follow: (meta) => follow(s, meta),
    goal: (cmd) => goalCmd(s, cmd),
    setVote: (v) => { s.vote = v; },
    setPaused: (p) => { s.paused = p; },
    update: (dt) => update(s, dt),
    render: (ctx) => render(s, ctx),
  };
}

/** Sahne: gece modları ortak odada ('room'), gündüz modları kendi sahnesinde. */
const sceneOf = (id) => (isDayMood(id) ? id : 'room');

function structuredCloneEnv(env) {
  const o = {};
  for (const [k, v] of Object.entries(env)) o[k] = Array.isArray(v) ? [...v] : v;
  return o;
}

function applyCatTarget(s, m, delay) {
  const c = m.cat;
  s.catPending = { want: c.want, x: c.x, y: c.y, purr: c.purr || 0 };
  s.catDelayUntil = s.t + delay;
}

export function setMood(s, id) {
  const m = MOOD_BY_ID[id];
  if (!m || (id === s.moodId && s.poseT >= 1)) return false;
  s.moodId = id; s.moodStart = s.t;
  // sahne değişiyorsa yumuşak perde: 0,6 sn'de kararır/aydınlanır, sahne o anda değişir
  if (sceneOf(id) !== (s.sceneSwap?.to ?? s.sceneId)) s.sceneSwap = { start: s.t, to: sceneOf(id) };
  if (m.pose !== s.pose) { s.poseOld = s.pose; s.pose = m.pose; s.poseT = 0; s.oldFace = { ...s.lastP }; }
  applyCatTarget(s, m, m.id === 'yalnizlik' ? 3.5 : 0.8);
  return true;
}

function triggerGift(s, type, meta = {}) {
  const g = GIFTS[type];
  if (!g) return false;
  // renk, teşekkür ve tepki o anki moda göre (src/events/giftMood.js)
  s.transients.push({ kind: g.fx, start: s.t, dur: g.dur, pal: paletteOf(s.moodId) });
  s.lastGift = { type, until: s.t + g.dur }; // listede o hediye parlar
  if (s.sceneId !== 'room') s.transients.push({ kind: 'dayGift', scene: s.sceneId, start: s.t, dur: Math.max(7, g.dur), pal: paletteOf(s.moodId) });
  moodReaction(s, s.moodId, g.dur, catComes);
  if (g.hold) s.overrides.hold = { v: g.hold, until: s.t + g.dur };
  if (g.dream) s.overrides.dream = { v: 1, until: s.t + g.dur };
  if (g.moon) s.overrides.moon = { v: 1.4, until: s.t + g.dur };
  if (g.catHug) catComes(s, g.dur);
  s.overrides.thanks = { v: 1, until: s.t + 2.6 };
  pushToast(s, thanksText(s.moodId, s.lang, meta.user, s.giftN = (s.giftN || 0) + 1), meta);
  return true;
}

function catComes(s, dur) {
  const target = s.pose === 'lie' ? { x: 420, y: 1290 } : s.pose === 'back' ? { x: 600, y: 1310 } : { x: 720, y: 1330 };
  s.overrides.cat = { v: { want: 'sit', ...target, purr: 1 }, until: s.t + dur };
  s.cat.heart = 1;
}

function interact(s, kind, meta = {}) {
  const dur = 9;
  if (kind === 'kedi') { catComes(s, dur); s.transients.push({ kind: 'hearts', start: s.t, dur: 5 }); }
  else if (kind === 'cay') s.overrides.hold = { v: 'tea', until: s.t + dur };
  else if (kind === 'kahve') { s.overrides.hold = { v: 'coffee', until: s.t + dur }; s.transients.push({ kind: 'coffee', start: s.t, dur: 6 }); }
  else if (kind === 'yagmur') s.overrides.rain = { v: 1, until: s.t + 25 };
  else if (kind === 'selam') { s.overrides.thanks = { v: 1, until: s.t + 3 }; s.cat.heart = 1; }
  else return false;
  if (s.sceneId !== 'room') s.transients.push({ kind: 'dayPop', scene: s.sceneId, start: s.t, dur: 3 });
  if (meta.user) pushToast(s, T(s.lang, 'interact_' + kind, meta.user), meta);
  return true;
}

/** Beğeni: sağ alttan süzülen küçük kalpler. Her beğeniye tek tek baloncuk çıkmaz (spam yok). */
function like(s, meta = {}) {
  s.likes++;
  goalAdd(s, 'like', 1);
  if (!s.transients.some((g) => g.kind === 'likes' && s.t - g.start < 1.5)) s.transients.push({ kind: 'likes', start: s.t, dur: 4 });
  s.overrides.smile = { v: 1, until: s.t + 1.5 };
  return true;
}
/** Takip: karşılama baloncuğu + pencerede parıltı + kedi selam verir. */
function follow(s, meta = {}) {
  goalAdd(s, 'follow', 1);
  s.transients.push({ kind: 'follow', start: s.t, dur: 4 });
  s.cat.heart = 1; s.overrides.thanks = { v: 1, until: s.t + 2.2 };
  pushToast(s, T(s.lang, 'follow', meta.user), meta);
  return true;
}

function pushToast(s, text, meta = {}) {
  s.toasts.push({ text, start: s.t, test: meta.source === 'test', manual: meta.source === 'manual' });
  if (s.toasts.length > 3) s.toasts.shift();
}

function ov(s, key, fallback) {
  const o = s.overrides[key];
  if (o && s.t < o.until) return o.v;
  if (o) delete s.overrides[key];
  return fallback;
}

/* ---------------- Güncelleme ---------------- */
function update(s, dt) {
  if (s.paused) { s.pauseA = approach(s.pauseA, 1, 4, dt); s.t += dt * 0.25; return; }
  s.pauseA = approach(s.pauseA, 0, 3, dt);
  s.t += dt;
  const m = MOOD_BY_ID[s.moodId];
  const rate = 1.2;
  for (const [k, v] of Object.entries(m.env)) {
    let target = v;
    if (k === 'dream') target = ov(s, 'dream', v);
    if (k === 'moon') target = ov(s, 'moon', v);
    if (k === 'rain') target = Math.max(v, ov(s, 'rain', 0));
    if (k === 'lamp') target = Math.max(v, ov(s, 'lamp', 0));
    if (Array.isArray(v)) s.env[k] = s.env[k].map((c, i) => approach(c, target[i], rate, dt));
    else s.env[k] = approach(s.env[k], target, rate, dt);
  }
  for (const k of FX_KEYS) s.fx[k] = approach(s.fx[k] || 0, Math.max(m.fx[k] || 0, ov(s, 'fx_' + k, 0)), rate, dt);
  for (const [k, v] of Object.entries(m.face)) s.face[k] = approach(s.face[k] ?? 0, v, 2, dt);
  s.lying = approach(s.lying, s.pose === 'lie' ? 1 : 0, 2.2, dt);
  if (s.poseT < 1) s.poseT = Math.min(1, s.poseT + dt / POSE_FADE);
  if (s.sceneSwap && s.t - s.sceneSwap.start >= 0.6) s.sceneId = s.sceneSwap.to;
  if (s.sceneSwap && s.t - s.sceneSwap.start >= 1.2) s.sceneSwap = null;
  s.transients = s.transients.filter((g) => s.t - g.start < g.dur);
  s.toasts = s.toasts.filter((g) => s.t - g.start < 5);

  // kedi
  let want = ov(s, 'cat', null) || (s.t >= s.catDelayUntil ? s.catPending : null);
  // Kedi uyuyorsa ara sıra uyanır, yere iner, gezinir ve geri döner (70 sn döngü)
  if (want && !s.overrides.cat && want.want === 'sleep') {
    const c = (s.t - s.moodStart) % 70;
    if (c > 40 && c < 50) want = { want: 'sit', x: 880, y: 1660, purr: 0 };
    else if (c >= 50 && c < 58) want = { want: 'sit', x: 300, y: 1690, purr: 0 };
  }
  if (want) { s.cat.tx = want.x; s.cat.ty = want.y; s.cat.want = want.want; s.cat.purr = approach(s.cat.purr, want.purr || 0, 2, dt); }
  updateCat(s.cat, dt, s.t);
  s.clock = clockText(s);
}

function clockText(s) {
  if (s.moodId === 'uyku' || s.fixedClock) return s.fixedClock || '02:17';
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** Bu kare için karakter parametreleri (yüz + modun animate fonksiyonu). */
function characterParams(s, moodId) {
  const m = MOOD_BY_ID[moodId];
  const lt = s.t - s.moodStart;
  const p = { ...s.face, t: s.t, hold: m.hold, sip: 0, toss: 0, float: 0, scribbleSpeed: 1 };
  const ctx = { env: s.env };
  if (m.animate) m.animate(p, lt, ctx);
  // göz kırpma (deterministik)
  const bc = (s.t + 1.7) % 4.3;
  p.blink = bc < 0.14 ? Math.sin((bc / 0.14) * Math.PI) : 0;
  p.hold = ov(s, 'hold', p.hold);
  if ((p.hold === 'tea' || p.hold === 'coffee') && m.hold !== p.hold) { const c = s.t % 4; p.sip = c > 1.5 && c < 3.5 ? Math.sin(((c - 1.5) / 2) * Math.PI) : 0; }
  if (ov(s, 'smile', 0)) p.smile = Math.max(p.smile, 0.6);
  if (ov(s, 'thanks', 0)) { p.smile = Math.max(p.smile, 0.9); p.eyeOpen = Math.max(p.eyeOpen, 0.9); p.lid = 0; p.tears = 0; p.brow = 0; if (p.hold === 'none') p.hold = 'wave'; }
  return p;
}

/* ---------------- Çizim ---------------- */
function render(s, ctx) {
  const env = { ...s.env, t: s.t, clockText: s.clock || '02:17' };
  const m = MOOD_BY_ID[s.moodId];
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // 1) oda (sahne biraz aşağı kaydırılır; üst bölge TikTok arayüzüne ve yazılara kalır)
  const cam = s.camera;
  ctx.save();
  if (cam.zoom !== 1) { ctx.translate(W / 2, H / 2); ctx.scale(cam.zoom, cam.zoom); ctx.translate(-cam.x, -cam.y); }
  ctx.save(); ctx.translate(0, SHIFT);
  const room = s.sceneId === 'room';
  const p = characterParams(s, s.moodId);
  s.lastP = p;
  if (room) {
    Room.drawWall(ctx, env);
    Room.drawFloorDecor(ctx, env);
    Room.drawOutside(ctx, env);
    Room.drawWindowFrame(ctx, env);
    Room.drawCurtain(ctx, env);
    Room.drawSillItems(ctx, env, s.pose !== 'lie' ? p.hold : 'none');
    Room.drawNightstand(ctx, env);
    // 2) rüya dünyası (oda üstüne)
    FX.dreamWorld(ctx, s.t, env.dream);
    // 3) yatak + karakter + kedi (katman sırası poza göre)
    Room.drawBedBase(ctx, env);
  } else Day.drawDayBack(ctx, s.sceneId, env); // ☀️ gündüz sahnesi + oturma yüzeyi
  const drawPose = (pose, alpha, params) => {
    if (alpha <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= alpha;
    const pos = POS[pose];
    if (pose !== 'lie') Room.softShadow(ctx, pos.x, pos.y + 300, 190, 34, 0.35 * (1 - (params.float || 0) / -80));
    POSES[pose](ctx, pos.x, pos.y + (params.float || 0), params);
    ctx.restore();
  };
  const fadeIn = smooth(s.poseT), fadeOut = 1 - fadeIn;
  const oldP = s.poseOld ? { ...(s.oldFace || p), t: s.t, blink: 0 } : null;
  // yatan poz battaniyenin altında
  // (yatan poz yalnızca odada: gündüz sahnelerinde yatak/battaniye yok)
  if (room && s.pose === 'lie') drawPose('lie', fadeIn, p);
  if (room && s.poseOld === 'lie' && fadeOut > 0.01) drawPose('lie', fadeOut, oldP);
  if (room) Room.drawBlanket(ctx, env, s.lying, p.toss || 0);
  if (s.poseOld && s.poseOld !== 'lie' && fadeOut > 0.01) drawPose(s.poseOld, fadeOut, oldP);
  if (s.pose !== 'lie') drawPose(s.pose, fadeIn, p);
  Room.softShadow(ctx, s.cat.x + 5, s.cat.y + 4, s.cat.pose === 'sleep' ? 95 : 70, 16, 0.35);
  drawCat(ctx, s.cat, s.t);
  drawKitten(ctx, s.t); // yavru kedi oyuncak balıkla oynar
  if (s.sceneId === 'okyanus') drawPuppy(ctx, s.t); // kumsalda yavru köpek kediyle balığı paylaşır
  if (s.cat.heart > 0.02) FX.heart(ctx, s.cat.x, s.cat.y - 230 - (1 - s.cat.heart) * 80, 18);
  if (!room) Day.drawDayAmbient(ctx, s.sceneId, env);

  // 4) ortam efektleri
  const head = HEAD[s.pose];
  const f = s.fx;
  if (f.scribble > 0.01) FX.scribble(ctx, s.t, f.scribble * fadeIn, head.x, head.y - (s.pose === 'lie' ? 10 : 30), p.scribbleSpeed);
  if (f.stars > 0.01) FX.stars(ctx, s.t, f.stars);
  if (f.clouds > 0.01) FX.clouds(ctx, s.t, f.clouds);
  if (f.fireflies > 0.01) FX.fireflies(ctx, s.t, f.fireflies);
  if (f.petals > 0.01) FX.petals(ctx, s.t, f.petals);
  if (f.wilted > 0.01) FX.petals(ctx, s.t, f.wilted, undefined, true);
  if (f.hearts > 0.01) FX.hearts(ctx, s.t, f.hearts, head.x, head.y + 200);
  if (f.leaves > 0.01) FX.leaves(ctx, s.t, f.leaves);
  if (f.birds > 0.01) FX.birds(ctx, s.t, f.birds);
  if (f.breath > 0.01) FX.breathRing(ctx, s.t, f.breath, head.x, head.y + 40);
  if (f.doodles > 0.01) FX.doodles(ctx, s.t, f.doodles);
  if (f.notes > 0.01) FX.notes(ctx, s.t, f.notes, head.x + 150, head.y - 60);
  if (f.battery > 0.01) FX.battery(ctx, s.t, f.battery, head.x + 40, head.y - 190);
  if (f.sunbeam > 0.01) FX.sunbeam(ctx, s.t, f.sunbeam);
  if (f.shooting > 0.01) FX.shootingStars(ctx, s.t, f.shooting);
  if (f.streetLights > 0.01) FX.streetLights(ctx, s.t, f.streetLights);
  if (f.vinyl > 0.01) FX.vinyl(ctx, s.t, f.vinyl);
  if (f.books > 0.01) FX.books(ctx, s.t, f.books);
  if (f.glow > 0.01) FX.glow(ctx, s.t, f.glow, head.x, head.y + 220);
  if (f.confetti > 0.01) FX.confetti(ctx, s.t, f.confetti);
  if (f.sparkle > 0.01) { ctx.save(); ctx.globalAlpha *= f.sparkle; ctx.fillStyle = 'rgba(255,240,200,0.9)'; for (let i = 0; i < 14; i++) { const k = Math.abs(Math.sin(s.t * 1.3 + i)); FX.sparkle(ctx, 100 + hash(i) * 880, 300 + hash(i * 4) * 1000, 4 + k * 6); } ctx.restore(); }

  // 5) hediye / etkileşim efektleri
  for (const g of s.transients) {
    const pr = (s.t - g.start) / g.dur;
    if (g.kind === 'flowers') FX.giftFlowers(ctx, s.t, pr, g.pal);
    else if (g.kind === 'butterflies') FX.giftButterflies(ctx, s.t, pr, g.pal);
    else if (g.kind === 'starshower') FX.giftStarShower(ctx, s.t, pr, g.pal);
    else if (g.kind === 'moon') FX.giftMoonbeam(ctx, s.t, pr, g.pal);
    else if (g.kind === 'galaxy') FX.giftGalaxy(ctx, s.t, pr, g.pal);
    else if (g.kind === 'hearts') FX.giftHearts(ctx, s.t, pr, head.x, head.y + 120, g.pal);
    else if (g.kind === 'coffee') FX.giftCoffeeSwirl(ctx, s.t, pr, head.x, head.y + 60);
    else if (g.kind === 'likes') FX.likeHearts(ctx, s.t, pr);
    else if (g.kind === 'follow') FX.followSparkle(ctx, s.t, pr);
    else if (g.kind === 'dayGift' && g.scene === s.sceneId) Day.drawDayGift(ctx, g.scene, s.t, pr, g.pal);
    else if (g.kind === 'dayPop' && g.scene === s.sceneId) Day.drawDayPop(ctx, g.scene, s.t, pr, head.x, head.y - 20);
  }

  ctx.restore();
  ctx.restore();
  // 6) atmosfer
  Room.drawAtmosphere(ctx, env);

  // 6b) sahne değişim perdesi (gece ↔ gündüz ve gündüz sahneleri arası)
  if (s.sceneSwap) {
    const k = Math.sin(Math.PI * clamp((s.t - s.sceneSwap.start) / 1.2));
    ctx.fillStyle = s.sceneSwap.to === 'room' ? `rgba(12,14,42,${k})` : `rgba(255,246,232,${k})`;
    ctx.fillRect(0, -700, W, H + 1400);
  }
  // 7) arayüz
  if (s.ui.show) drawUI(ctx, s, m);
  if (s.pauseA > 0.01) drawPause(ctx, s);
  ctx.restore();
}

function wrap(ctx, text, maxW) {
  const words = text.split(' '); const lines = []; let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function drawUI(ctx, s, m) {
  const top = s.ui.topPad;
  const lt = s.t - s.moodStart;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  // logo
  if (s.ui.logo) {
    ctx.font = '800 34px "Trebuchet MS", "Segoe UI", sans-serif';
    if (m.day) { ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(20,18,50,0.55)'; ctx.strokeText('MOOD WORLD', W / 2, top); } // açık gökyüzünde okunur kalsın
    ctx.fillStyle = 'rgba(243,223,160,0.92)';
    ctx.fillText('MOOD WORLD', W / 2, top);
  }
  // mod etiketi
  const a = smooth(clamp(lt / 1.2));
  const sn = showNum(m.id);
  const name = (m.day ? '☀️ ' : '') + (sn ? `${sn}/${setOf(m.id).length} · ${m.name[s.lang]}` : m.name[s.lang]);
  ctx.font = '700 44px "Trebuchet MS", "Segoe UI", "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
  const tw = ctx.measureText(name).width + 70;
  ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(12,14,40,0.62)'; roundRect(ctx, W / 2 - tw / 2, top + 36, tw, 74, 37); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.fillText(name, W / 2, top + 74);
  // söz / altyazı
  // Söz: yayındaki modlarda 30 sn'de bir sıradaki cümleye yumuşak geçiş
  const pool = MOOD_LINES[m.id]?.[s.lang === 'en' ? 'en' : 'tr'];
  const QS = 30, qi = pool ? Math.floor(Math.max(0, lt - 1.2) / QS) : 0, qt = Math.max(0, lt - 1.2) - qi * QS;
  const quote = s.ui.subtitle ?? (pool ? pool[qi % pool.length] : m.quote[s.lang]);
  const qa = s.ui.subtitle ? 1 : smooth(clamp(qt / 1.5)) * (pool ? smooth(clamp((QS - qt) / 1.2)) : 1);
  if (quote && qa > 0.01) {
    ctx.globalAlpha = qa;
    ctx.font = 'italic 600 40px "Trebuchet MS", "Segoe UI", sans-serif';
    const lines = wrap(ctx, quote, 900);
    lines.forEach((ln, i) => {
      const y = top + 160 + i * 52;
      ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(8,8,26,0.7)'; ctx.strokeText(ln, W / 2, y);
      ctx.fillStyle = '#f4efff'; ctx.fillText(ln, W / 2, y);
    });
  }
  ctx.globalAlpha = 1;
  // oylama
  if (s.vote) drawVote(ctx, s, top + 290);
  else if (s.ui.hints && !s.toasts.length) {
    // TikTok'un alt yorum akışıyla çakışmasın diye ipucu üstte, sözün altında durur
    const hy = top + 300;
    // Her ikinci 8 sn'de mod slaytı: izleyici hangi modu nasıl isteyeceğini görür
    const slot = Math.floor(s.t / 8);
    if (slot % 2 === 0) drawMoodSlide(ctx, s, hy);
    else {
      const hints = T(s.lang, m.day ? 'hintsDay' : 'hints');
      const idx = Math.floor(slot / 2) % hints.length;
      const ha = Math.sin(((s.t % 8) / 8) * Math.PI);
      ctx.globalAlpha = 0.85 * clamp(ha * 2);
      ctx.font = '600 32px "Trebuchet MS", "Segoe UI", sans-serif';
      ctx.fillStyle = m.day ? 'rgba(12,14,40,0.7)' : 'rgba(12,14,40,0.55)';
      const hw = ctx.measureText(hints[idx]).width + 50;
      roundRect(ctx, W / 2 - hw / 2, hy - 28, hw, 56, 28); ctx.fill();
      ctx.fillStyle = '#e9e4ff'; ctx.fillText(hints[idx], W / 2, hy);
      ctx.globalAlpha = 1;
    }
  }
  if (s.ui.gifts) drawGiftList(ctx, s);
  if (s.goal) drawGoal(ctx, s);
  // teşekkür / bildirim baloncukları
  s.toasts.forEach((tst, i) => {
    const age = s.t - tst.start;
    const ta = clamp(age * 4) * clamp((5 - age) * 2);
    const y = top + 300 + (s.vote ? 380 : 0) + i * 82 - smooth(clamp(age * 3)) * 10;
    ctx.globalAlpha = ta;
    ctx.font = '700 36px "Trebuchet MS", "Segoe UI", sans-serif';
    const label = tst.test ? `[${T(s.lang, 'test')}] ` : '';
    const text = label + tst.text;
    const w = ctx.measureText(text).width + 100;
    ctx.fillStyle = tst.test ? 'rgba(120,60,20,0.85)' : 'rgba(90,40,120,0.82)';
    roundRect(ctx, W / 2 - w / 2, y - 32, w, 64, 32); ctx.fill();
    FX.heart(ctx, W / 2 - w / 2 + 40, y, 12);
    ctx.fillStyle = '#fff'; ctx.fillText(text, W / 2 + 18, y);
  });
  ctx.globalAlpha = 1;
}

function drawVote(ctx, s, y) {
  const v = s.vote;
  const sum = v.options.reduce((a, o) => a + o.count, 0), total = Math.max(1, sum);
  const h = 110 + v.options.length * 74;
  ctx.fillStyle = 'rgba(10,12,36,0.78)'; roundRect(ctx, 90, y, W - 180, h, 34); ctx.fill();
  ctx.strokeStyle = 'rgba(243,223,160,0.7)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#f3dfa0'; ctx.font = '800 40px "Trebuchet MS", "Segoe UI", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(v.closed ? T(s.lang, 'voteResult') : T(s.lang, 'voteTitle'), W / 2, y + 46);
  // geri sayım çubuğu
  const frac = clamp(v.remaining / v.duration);
  ctx.fillStyle = 'rgba(255,255,255,0.15)'; roundRect(ctx, 130, y + 76, W - 260, 10, 5); ctx.fill();
  ctx.fillStyle = '#f3dfa0'; roundRect(ctx, 130, y + 76, (W - 260) * frac, 10, 5); ctx.fill();
  v.options.forEach((o, i) => {
    const oy = y + 110 + i * 74;
    const mm = MOOD_BY_ID[o.id];
    const win = v.closed && v.winner === o.id;
    ctx.fillStyle = win ? 'rgba(243,223,160,0.35)' : 'rgba(255,255,255,0.08)';
    roundRect(ctx, 130, oy, W - 260, 60, 20); ctx.fill();
    ctx.fillStyle = 'rgba(160,140,255,0.45)';
    roundRect(ctx, 130, oy, (W - 260) * (o.count / total), 60, 20); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '700 34px "Trebuchet MS", "Segoe UI", sans-serif';
    ctx.fillText(`!${i + 1}  ${mm.name[s.lang]}`, 156, oy + 31);
    if (sum > 0) { ctx.textAlign = 'right'; ctx.fillText(String(o.count), W - 156, oy + 31); }
  });
  ctx.textAlign = 'center';
}

function drawPause(ctx, s) {
  ctx.globalAlpha = s.pauseA;
  ctx.fillStyle = '#0b0d26'; ctx.fillRect(0, -600, W, H + 1200);
  ctx.fillStyle = '#f3dfa0'; ctx.font = '800 64px "Trebuchet MS", "Segoe UI", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('MOOD WORLD', W / 2, H / 2 - 40);
  ctx.fillStyle = '#d9d4ff'; ctx.font = '600 40px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.fillText(T(s.lang, 'pause'), W / 2, H / 2 + 40);
  ctx.globalAlpha = 1;
}

export { MOODS };

// Sağ kenarda sade hediye listesi: hangi hediyenin ne yaptığını gösterir. Fiyat, sayaç,
// sıralama ya da "gönder" çağrısı YOK (docs/BILIMSEL_RAPOR.md). O an oynayan hediye parlar.
const GIFT_ICON = { gul: '🌹', kalp: '❤️', kahve: '☕', ay: '🌙', kelebek: '🦋', yildiz: '⭐', galaksi: '🌌' };
const GIFT_FX = {
  tr: { gul: 'çiçekler', kalp: 'kalpler', kahve: 'kahve molası', ay: 'ay ışığı', kelebek: 'kelebekler', yildiz: 'yıldız yağmuru', galaksi: 'galaksi' },
  en: { gul: 'flowers', kalp: 'hearts', kahve: 'coffee break', ay: 'moonlight', kelebek: 'butterflies', yildiz: 'star shower', galaksi: 'galaxy' },
};
function drawGiftList(ctx, s) {
  const lang = s.lang === 'en' ? 'en' : 'tr';
  const keys = Object.keys(GIFTS), x = W - 258, w = 240, rowH = 58, y0 = 676;
  const pal = paletteOf(s.moodId);
  ctx.save();
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = 'rgba(12,14,40,0.55)'; roundRect(ctx, x, y0 - 62, w, 50 + keys.length * rowH + 12, 24); ctx.fill();
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = '700 26px "Trebuchet MS", "Segoe UI", sans-serif'; ctx.fillStyle = pal[2];
  ctx.fillText(lang === 'en' ? '🎁 Gifts' : '🎁 Hediyeler', x + 18, y0 - 34);
  keys.forEach((k, i) => {
    const y = y0 + i * rowH + rowH / 2 - 8;
    const on = s.lastGift && s.lastGift.type === k && s.t < s.lastGift.until;
    if (on) { ctx.globalAlpha = 0.6 + 0.3 * Math.sin(s.t * 5); ctx.fillStyle = pal[0]; roundRect(ctx, x + 8, y - 26, w - 16, 52, 16); ctx.fill(); }
    ctx.globalAlpha = 0.95;
    ctx.font = '34px "Apple Color Emoji", "Segoe UI Emoji", sans-serif'; ctx.fillText(GIFT_ICON[k] || '🎁', x + 16, y);
    ctx.font = '700 26px "Trebuchet MS", "Segoe UI", sans-serif'; ctx.fillStyle = '#ffffff'; ctx.fillText(GIFTS[k].label[lang], x + 66, y - 10);
    ctx.font = '500 21px "Trebuchet MS", "Segoe UI", sans-serif'; ctx.fillStyle = '#d9d4ff'; ctx.fillText(GIFT_FX[lang][k], x + 66, y + 14);
  });
  ctx.restore();
}

/* ---------- Topluluk hedefi (ücretsiz: beğeni / takip) ----------
   Sayılar panelden gelir: TikTok olayları otomatik okunmaz. Yayıncı TikTok'ta gördüğü sayıyı
   panele yazar ya da "+" ile ekler. Hedef dolunca bir kez kutlama olur; geri sayım, süre baskısı yok. */
function goalCmd(s, c) {
  if (c.action === 'clear') { s.goal = null; return; }
  if (c.action === 'set') { s.goal = { kind: c.kind, target: c.target, cur: 0, done: false, start: s.t }; return; }
  if (!s.goal) return;
  if (c.action === 'add') goalAdd(s, s.goal.kind, c.n);
  if (c.action === 'cur') { s.goal.cur = 0; goalAdd(s, s.goal.kind, c.v); }
}
function goalAdd(s, kind, n) {
  const g = s.goal; if (!g || g.kind !== kind) return;
  g.cur = Math.max(0, g.cur + n);
  if (!g.done && g.cur >= g.target) {
    g.done = true; g.doneAt = s.t;
    s.transients.push({ kind: 'starshower', start: s.t, dur: 8, pal: paletteOf(s.moodId) });
    s.overrides.fx_confetti = { v: 0.9, until: s.t + 8 };
    s.overrides.fx_sparkle = { v: 0.7, until: s.t + 10 };
    s.overrides.smile = { v: 1, until: s.t + 6 };
    catComes(s, 10);
    pushToast(s, s.lang === 'en' ? 'Goal reached! Thank you all 💛' : 'Hedef tamam! Hepinize teşekkürler 💛');
  }
}
function drawGoal(ctx, s) {
  const g = s.goal, lang = s.lang === 'en' ? 'en' : 'tr';
  // Ekranın altında, yatay şerit (üst kısım mod adı ve söz için boş kalır)
  const w = 760, h = 100, x = (W - w) / 2, y = H - 140 - h, pal = paletteOf(s.moodId);
  const p = clamp(g.cur / g.target);
  const icon = g.kind === 'follow' ? '➕' : '❤️';
  const title = g.kind === 'follow' ? (lang === 'en' ? 'Follow goal' : 'Takip hedefi') : (lang === 'en' ? 'Like goal' : 'Beğeni hedefi');
  const fmt = (n) => n.toLocaleString(lang === 'en' ? 'en-US' : 'tr-TR');
  ctx.save();
  ctx.globalAlpha = 0.92;
  ctx.fillStyle = 'rgba(12,14,40,0.6)'; roundRect(ctx, x, y, w, h, 28); ctx.fill();
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left'; ctx.font = '700 28px "Trebuchet MS", "Segoe UI", sans-serif'; ctx.fillStyle = pal[2];
  ctx.fillText(icon + ' ' + title, x + 26, y + 32);
  ctx.textAlign = 'right'; ctx.fillStyle = '#ffffff';
  ctx.fillText(g.done ? (lang === 'en' ? 'Done! 💛' : 'Tamam! 💛') : `${fmt(Math.min(g.cur, g.target))} / ${fmt(g.target)}`, x + w - 26, y + 32);
  // çubuk
  ctx.fillStyle = 'rgba(255,255,255,0.15)'; roundRect(ctx, x + 26, y + 60, w - 52, 24, 12); ctx.fill();
  if (p > 0) {
    const gr = ctx.createLinearGradient(x + 26, 0, x + w - 26, 0); gr.addColorStop(0, pal[0]); gr.addColorStop(1, pal[1]);
    ctx.fillStyle = gr; roundRect(ctx, x + 26, y + 60, Math.max(24, (w - 52) * p), 24, 12); ctx.fill();
  }
  ctx.restore();
}

/* Mod slaytı: yayındaki 5 mod tek sırada kart olarak sağdan kayarak gelir, 8 sn durur, sola kayar.
   Kart: numara · ad · yorumda yazılacak kod. Şimdiki mod kartı vurgulanır. */
function drawMoodSlide(ctx, s, cy) {
  const lang = s.lang === 'en' ? 'en' : 'tr';
  const day = isDayMood(s.moodId);
  const cards = setOf(s.moodId).map((id) => MOOD_BY_ID[id]);
  const u = (s.t % 8) / 8;
  const inP = smooth(clamp(u / 0.1)), outP = smooth(clamp((u - 0.9) / 0.1));
  const dx = (1 - inP) * W - outP * W;
  const pal = paletteOf(s.moodId);
  const per = cards.length, gap = 10, cw = Math.floor((W - 40 - (per - 1) * gap) / per), ch = 112;
  const x0 = (W - (per * cw + (per - 1) * gap)) / 2 + dx;
  ctx.save();
  ctx.globalAlpha = 0.95;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '700 28px "Trebuchet MS", "Segoe UI", "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
  const title = day ? (lang === 'en' ? '☀️ Afternoon moods · a new view every 3 min' : '☀️ Öğlen modları · her 3 dakikada yeni manzara')
    : (lang === 'en' ? 'Moods · a new one every 3 minutes' : 'Modlar · her 3 dakikada bir değişir');
  const tw = ctx.measureText(title).width + 44;
  ctx.fillStyle = 'rgba(12,14,40,0.62)'; roundRect(ctx, W / 2 - tw / 2 + dx, cy - 30, tw, 48, 24); ctx.fill();
  ctx.fillStyle = pal[2]; ctx.fillText(title, W / 2 + dx, cy - 6);
  cards.forEach((m, i) => {
    const x = x0 + i * (cw + gap), y = cy + 32;
    const cur = m.id === s.moodId;
    ctx.fillStyle = cur ? 'rgba(59,50,144,0.88)' : 'rgba(12,14,40,0.62)'; roundRect(ctx, x, y, cw, ch, 20); ctx.fill();
    if (cur) { ctx.lineWidth = 3; ctx.strokeStyle = '#f3dfa0'; roundRect(ctx, x, y, cw, ch, 20); ctx.stroke(); }
    ctx.font = '800 46px "Trebuchet MS", "Segoe UI", sans-serif'; ctx.fillStyle = pal[0];
    ctx.fillText(String(i + 1), x + cw / 2, y + 38);
    ctx.font = '700 24px "Trebuchet MS", "Segoe UI", sans-serif'; ctx.fillStyle = '#ffffff';
    ctx.fillText(m.name[lang], x + cw / 2, y + 84, cw - 14);
  });
  ctx.restore();
}
