// Uygulamanın kendi kodundan (src/) sesli MP4 üretir.
//   Görüntü: src/engine/stage.js — canlı uygulamanın çizdiği sahnenin aynısı, kare kare.
//   Ses:     src/audio/audio.js  — canlı uygulamanın ses motoru, OfflineAudioContext ile.
//   Olaylar: src/voting/voting.js + stage etkileşimleri — hepsi SİMÜLE ve ekranda etiketli.
// Kullanım: node render-video.mjs promo30 | demo5 | prova10 | shots | onizleme
import { createCanvas } from '@napi-rs/canvas';
import { OfflineAudioContext } from 'node-web-audio-api';
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createStage } from '../src/engine/stage.js';
import { AudioEngine } from '../src/audio/audio.js';
import { MOODS, MOOD_BY_ID, CORE_MOODS, ALL_MOODS, DAY_MOODS } from '../src/moods/moods.js';
import { Voting, parseComment } from '../src/voting/voting.js';
import { GIFTS } from '../src/events/gifts.js';
import { W, H, clamp, smooth, lerp, roundRect } from '../src/engine/util.js';
import { heart } from '../src/animations/effects.js';

const FPS = 30, SR = 44100;
const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
const mode = process.argv[2] || 'promo30';
const FONT = '"Trebuchet MS", "Segoe UI", sans-serif';

/* ---------- Senaryo altyapısı ---------- */
function rng(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
const NAMES = ['Elif', 'Mert', 'Zeynep_34', 'Ayşe', 'Çağrı', 'Gökhan', 'Şule', 'İlker', 'Özge', 'Burak', 'Ece', 'Ümit', 'Derya', 'Kaan', 'Nur'];

/** Bir senaryo: olay listesi + kare başı kanca. Olaylar {t, do(stage, ctx)}. */
function scenario(len) {
  return { len, events: [], audio: [], sfx: [], cam: null, overlay: null, voting: null, add(t, fn) { this.events.push({ t, fn }); return this; } };
}
function moodAt(sc, t, id) { sc.add(t, (st) => st.setMood(id)); sc.audio.push({ t, levels: MOOD_BY_ID[id].audio }); }
function gift(sc, t, type, user) { sc.add(t, (st) => st.gift(type, { user, source: 'test' })); sc.sfx.push({ t, kind: 'gift' }); }
function likes(sc, t, n) { for (let i = 0; i < n; i++) sc.add(t + i * 0.25, (st) => st.like({ source: 'test' })); sc.sfx.push({ t, kind: 'like' }); }
function follow(sc, t, user) { sc.add(t, (st) => st.follow({ user, source: 'test' })); sc.sfx.push({ t, kind: 'follow' }); }
function comment(sc, t, user, text) {
  const cmd = parseComment(text);
  sc.add(t, (st, x) => {
    if (!cmd) return;
    if (cmd.kind === 'interact') st.interact(cmd.what, { user, source: 'test' });
    if ((cmd.kind === 'vote' || cmd.kind === 'mood') && x.voting) x.voting.vote(user, cmd.option ?? cmd.mood);
  });
  if (cmd?.kind === 'interact' && cmd.what === 'cay') sc.sfx.push({ t, kind: 'glass' });
  if (cmd?.kind === 'interact' && cmd.what === 'yagmur') sc.audio.push({ t, levels: { rain: 1 } }, { t: t + 25, levels: { rain: null } });
}

/* ---------- Kaplamalar ---------- */
function badge(ctx, text) {
  ctx.save(); ctx.font = `700 26px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + 36;
  ctx.fillStyle = 'rgba(140,70,20,0.85)'; roundRect(ctx, 24, H - 84, w, 46, 23); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillText(text, 42, H - 61); ctx.restore();
}
function subtitle(ctx, text, a) {
  if (!text || a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `700 50px ${FONT}`; const w = ctx.measureText(text).width + 80;
  ctx.fillStyle = 'rgba(8,8,26,0.55)'; roundRect(ctx, W / 2 - w / 2, H - 470, w, 84, 42); ctx.fill();
  ctx.fillStyle = '#fbf8ff'; ctx.fillText(text, W / 2, H - 428); ctx.restore();
}
function subsAt(subs, t) { for (const [a, b, s] of subs) if (t >= a && t < b) return [s, clamp((t - a) * 3) * clamp((b - t) * 3)]; return [null, 0]; }
function endCard(ctx, t, start) {
  const k = smooth(clamp((t - start) / 1.2)); if (k <= 0) return;
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.globalAlpha = k * 0.82; ctx.fillStyle = '#0c0a2a'; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = k; ctx.fillStyle = '#e9e2ff'; ctx.font = `italic 600 46px ${FONT}`;
  ctx.fillText('Herkes uyur, bazı zihinler susmaz.', W / 2, H / 2 - 170);
  ctx.globalAlpha = smooth(clamp((t - start - 1) / 1)); ctx.fillStyle = '#f3dfa0'; ctx.font = `900 128px ${FONT}`;
  ctx.fillText('MOOD WORLD', W / 2, H / 2);
  ctx.beginPath(); ctx.arc(W / 2, H / 2 - 330, 60, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0c0a2a'; ctx.beginPath(); ctx.arc(W / 2 + 26, H / 2 - 344, 54, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = smooth(clamp((t - start - 2) / 1)); ctx.fillStyle = '#fff'; ctx.font = `700 54px ${FONT}`;
  ctx.fillText('Ruh halini sen seç.', W / 2, H / 2 + 140);
  ctx.fillStyle = 'rgba(233,226,255,0.8)'; ctx.font = `600 36px ${FONT}`;
  ctx.fillText('20 ruh hali. Bir dünya. Kontrol sende.', W / 2, H / 2 + 220);
  ctx.restore();
}

/* ---------- Senaryolar ---------- */
function promo30() {
  const sc = scenario(30);
  [[0, 'dusunce'], [6, 'uyku'], [12, 'yalnizlik'], [18, 'huzur'], [24, 'hayal']].forEach(([t, id]) => moodAt(sc, t, id));
  const subs = [[0.5, 5.6, 'Herkes uyudu.'], [6.4, 11.6, 'Saat yine 02:17.'], [12.4, 17.6, '…sonra yanıma o geldi.'], [18.4, 23.6, 'Bir bardak çay. Biraz huzur.'], [24.3, 26.2, 'Ve oda gökyüzüne açıldı.']];
  // Sinematik kamera: yakın planlardan genel plana yumuşak geçişler
  const shots = [
    [0, 6, { z: 1.55, x: 330, y: 1190 }, { z: 1.25, x: 380, y: 1150 }],   // düşünen yüz
    [6, 12, { z: 1.7, x: 890, y: 1120 }, { z: 1.15, x: 600, y: 1150 }],   // kırmızı saat → oda
    [12, 18, { z: 1.25, x: 400, y: 720 }, { z: 1.08, x: 520, y: 1080 }],  // yağmurlu pencere → kedi
    [18, 24, { z: 1.5, x: 480, y: 1040 }, { z: 1.2, x: 540, y: 1060 }],   // çay ve kedi
    [24, 30, { z: 1.0, x: W / 2, y: H / 2 }, { z: 1.12, x: W / 2, y: 900 }],
  ];
  sc.cam = (t) => { const s = shots.find(([a, b]) => t >= a && t < b) || shots.at(-1); const k = smooth((t - s[0]) / (s[1] - s[0])); return { zoom: lerp(s[2].z, s[3].z, k), x: lerp(s[2].x, s[3].x, k), y: lerp(s[2].y, s[3].y, k) }; };
  sc.ui = false;
  sc.overlay = (ctx, t) => { const [s, a] = subsAt(subs, t); subtitle(ctx, s, a); endCard(ctx, t, 26.2); };
  sc.sfx.push({ t: 27.2, kind: 'gift' });
  return sc;
}

function demo5() {
  const SEG = 15, sc = scenario(MOODS.length * SEG), r = rng(7);
  const gifts = Object.keys(GIFTS);
  MOODS.forEach((m, i) => {
    const t0 = i * SEG;
    moodAt(sc, t0, m.id);
    const k = i % 5, u = NAMES[i % NAMES.length];
    if (k === 0) likes(sc, t0 + 6, 6);
    if (k === 1) follow(sc, t0 + 6, u);
    if (k === 2) comment(sc, t0 + 6, u, ['!kedi', '!çay', '!kahve', '!yağmur'][i % 4]);
    if (k === 3) gift(sc, t0 + 6, gifts[i % gifts.length], u);
    if (k === 4) { likes(sc, t0 + 5, 4); comment(sc, t0 + 8, u, '!kedi'); }
  });
  sc.overlay = (ctx, t) => {
    const i = Math.min(MOODS.length - 1, Math.floor(t / SEG));
    badge(ctx, `DEMO · mod ${i + 1}/${MOODS.length} · olaylar SİMÜLE (TEST)`);
  };
  return sc;
}

function prova10() {
  const sc = scenario(600), r = rng(11);
  const pick = (a) => a[Math.floor(r() * a.length)];
  moodAt(sc, 0, 'dusunce');
  // Oylama: her 180 sn (uygulamadaki varsayılan), simüle edilmiş test izleyici oyları
  sc.voting = { interval: 180, duration: 30 };
  for (const vt of [180, 360, 540]) for (let k = 0; k < 9 + Math.floor(r() * 8); k++) comment(sc, vt + 2 + r() * 25, `${pick(NAMES)}_${k}`, `!${1 + Math.floor(r() * 3)}`);
  // Otomatik atmosfer döngüsü: oylama dışında 2 dk'da bir sıradaki temel mod
  for (const [t, id] of [[90, 'uyku'], [270, 'yalnizlik'], [450, 'hayal']]) moodAt(sc, t, id);
  // Rastgele (tohumlu) simüle olaylar
  for (let t = 8; t < 590; t += 6 + r() * 10) {
    const x = r();
    if (x < 0.4) likes(sc, t, 2 + Math.floor(r() * 6));
    else if (x < 0.55) follow(sc, t, pick(NAMES));
    else if (x < 0.8) comment(sc, t, pick(NAMES), pick(['!kedi', '!çay', '!kahve', '!yağmur', '!huzur', '!hayal', '!uyku']));
    else if (x < 0.88) gift(sc, t, pick(Object.keys(GIFTS)), pick(NAMES));
  }
  sc.overlay = (ctx, t) => badge(ctx, `PROVA · ${String(Math.floor(t / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')} · tüm izleyici olayları SİMÜLE`);
  return sc;
}

/* ---------- ☀️ Öğlen yayını: mod başına demo + geçiş tanıtımı ---------- */
const DAY_SUB = {
  kafe: 'Güneşli kafe · lo-fi · kahve molası', okyanus: 'Okyanus · dalga ve rüzgâr sesi', zen: 'Zen bahçesi · su sesi · kelebekler',
  calisma: 'Odak odası · şehir manzarası · piyano', bulut: 'Bulut rüyası · pastel gökyüzü · ambient',
};
function dayClip(id) {
  const sc = scenario(20), m = MOOD_BY_ID[id], i = DAY_MOODS.indexOf(id);
  sc.first = id; sc.audio.push({ t: 0, levels: m.audio });
  likes(sc, 4, 5);
  comment(sc, 7, NAMES[(i + 2) % NAMES.length], '!selam');
  gift(sc, 10, ['kahve', 'kelebek', 'gul', 'yildiz', 'galaksi'][i], NAMES[i]);
  follow(sc, 16.5, NAMES[(i + 5) % NAMES.length]);
  const subs = [[0.6, 3.8, DAY_SUB[id]]];
  sc.overlay = (ctx, t) => { const [x, a] = subsAt(subs, t); subtitle(ctx, x, a); badge(ctx, `ÖNİZLEME · öğlen modu ${i + 1}/5 · beğeni/yorum/hediye SİMÜLE (TEST)`); };
  return sc;
}
function dayTour() {
  const sc = scenario(78); sc.first = 'ilkkar'; sc.audio.push({ t: 0, levels: MOOD_BY_ID.ilkkar.audio });
  const plan = [[6, 'kafe'], [18, 'okyanus'], [30, 'zen'], [42, 'calisma'], [54, 'bulut'], [68, 'ilkkar']];
  for (const [t, id] of plan) moodAt(sc, t, id);
  gift(sc, 11, 'kahve', 'Elif'); comment(sc, 24, 'Mert', '!selam'); gift(sc, 35, 'kelebek', 'Zeynep_34');
  likes(sc, 46, 6); gift(sc, 58, 'galaksi', 'Ayşe'); follow(sc, 63, 'Kaan');
  const subs = [[0.5, 5.4, 'TR 11:59 · gece yayını'], [6.6, 10.5, '12:00 · ☀️ öğlen yayını başlar'], [68.6, 73, '17:00 · gece yayınına dönüş']];
  sc.overlay = (ctx, t) => {
    const [x, a] = subsAt(subs, t); subtitle(ctx, x, a);
    badge(ctx, 'ÖNİZLEME · gece → öğlen → gece · saatler temsilî · olaylar SİMÜLE (TEST)');
  };
  return sc;
}
function dayShots() {
  const dir = `${DIST}gunduz/ekran-goruntuleri/`; mkdirSync(dir, { recursive: true });
  const sheet = createCanvas(W * 5 / 4, H / 4 * 2), sx = sheet.getContext('2d');
  DAY_MOODS.forEach((id, i) => {
    for (const [suffix, withGift] of [['', false], ['-hediye', true]]) {
      const st = createStage({ mood: id }); st.state.fixedClock = '13:30';
      for (let k = 0; k < 30 * 9; k++) st.update(1 / 30);
      if (withGift) { st.gift(['kahve', 'kelebek', 'gul', 'yildiz', 'galaksi'][i], { user: NAMES[i], source: 'test' }); for (let k = 0; k < 30 * 3; k++) st.update(1 / 30); }
      const c = createCanvas(W, H), ctx = c.getContext('2d'); st.render(ctx);
      if (withGift) badge(ctx, 'hediye tepkisi · SİMÜLE (TEST)');
      writeFileSync(`${dir}${i + 1}-${id}${suffix}.png`, c.toBuffer('image/png'));
      sx.drawImage(c, i * W / 4, withGift ? H / 4 : 0, W / 4, H / 4);
    }
  });
  writeFileSync(`${DIST}gunduz/5-mod-genel-bakis.png`, sheet.toBuffer('image/png'));
  console.log('öğlen ekran görüntüleri → dist/gunduz/');
}

/* ---------- Render ---------- */
async function renderAudio(sc, wavPath) {
  // !yagmur gibi geçici seviye değişikliklerini tam seviye setlerine çevir
  const tl = []; let cur = { ...MOOD_BY_ID[sc.first || 'dusunce'].audio }, base = { ...cur };
  for (const e of [...sc.audio].sort((a, b) => a.t - b.t)) {
    if (ALL_MOODS.some((m) => m.audio === e.levels)) { base = { ...e.levels }; cur = { ...base }; }
    else for (const [k, v] of Object.entries(e.levels)) cur[k] = v == null ? base[k] : Math.max(v, base[k] ?? 0);
    tl.push({ t: e.t, levels: { ...cur } });
  }
  const ctx = new OfflineAudioContext(2, Math.ceil(SR * sc.len), SR);
  const buf = await new AudioEngine({ seed: 2026 }).renderOffline(ctx, sc.len, tl, sc.sfx);
  const L = buf.getChannelData(0), R = buf.getChannelData(1), n = L.length;
  const out = Buffer.alloc(44 + n * 4);
  out.write('RIFF', 0); out.writeUInt32LE(36 + n * 4, 4); out.write('WAVEfmt ', 8); out.writeUInt32LE(16, 16);
  out.writeUInt16LE(1, 20); out.writeUInt16LE(2, 22); out.writeUInt32LE(SR, 24); out.writeUInt32LE(SR * 4, 28); out.writeUInt16LE(4, 32); out.writeUInt16LE(16, 34);
  out.write('data', 36); out.writeUInt32LE(n * 4, 40);
  let peak = 0;
  for (let i = 0; i < n; i++) {
    const l = Math.max(-1, Math.min(1, L[i])), r = Math.max(-1, Math.min(1, R[i]));
    peak = Math.max(peak, Math.abs(l), Math.abs(r));
    out.writeInt16LE((l * 32000) | 0, 44 + i * 4); out.writeInt16LE((r * 32000) | 0, 46 + i * 4);
  }
  writeFileSync(wavPath, out);
  return peak;
}

function setup(sc, collect) {
  const stage = createStage({ mood: sc.first || 'dusunce' });
  stage.state.fixedClock = '02:17';
  stage.state.ui.show = sc.ui !== false;
  const x = {};
  if (sc.voting) {
    x.voting = new Voting({ interval: sc.voting.interval, duration: sc.voting.duration, rand: rng(5),
      onChange: (v) => stage.setVote(v),
      onResult: (id) => { stage.setMood(id); if (collect) { sc.audio.push({ t: stage.state.t, levels: MOOD_BY_ID[id].audio }); sc.sfx.push({ t: stage.state.t, kind: 'vote' }); } } });
  }
  return { stage, x, evs: [...sc.events].sort((a, b) => a.t - b.t), ei: 0 };
}
function step(run, sc, t) {
  while (run.ei < run.evs.length && run.evs[run.ei].t <= t) run.evs[run.ei++].fn(run.stage, run.x);
  run.x.voting?.tick(1 / FPS, run.stage.state.moodId);
  if (sc.cam) Object.assign(run.stage.state.camera, sc.cam(t));
  run.stage.update(1 / FPS);
}

async function renderVideo(sc, name) {
  const wav = `${DIST}${name}.wav`, mp4 = `${DIST}${name}.mp4`;
  const t0 = Date.now();
  const N = Math.round(sc.len * FPS);
  if (sc.voting) { const dry = setup(sc, true); for (let f = 0; f < N; f++) step(dry, sc, f / FPS); }
  const peak = await renderAudio(sc, wav);
  console.log(`[${name}] ses hazır (tepe ${peak.toFixed(2)}) ${((Date.now() - t0) / 1000).toFixed(0)} sn`);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-',
    '-i', wav, '-c:v', 'libx264', '-preset', 'medium', '-crf', sc.len > 120 ? '23' : '19', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', '-shortest', mp4], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res) => ff.on('close', res));
  const canvas = createCanvas(W, H), ctx = canvas.getContext('2d');
  const run = setup(sc, false), stage = run.stage;
  const write = (b) => new Promise((r) => (ff.stdin.write(b) ? r() : ff.stdin.once('drain', r)));
  for (let f = 0; f < N; f++) {
    const t = f / FPS;
    step(run, sc, t);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    stage.render(ctx);
    sc.overlay?.(ctx, t);
    await write(Buffer.from(ctx.getImageData(0, 0, W, H).data.buffer));
    if (f % (FPS * 30) === 0) console.log(`[${name}] ${Math.round(t)} / ${sc.len} sn`);
  }
  ff.stdin.end(); await done; rmSync(wav);
  console.log(`[${name}] HAZIR → dist/${name}.mp4  (${((Date.now() - t0) / 60000).toFixed(1)} dk)`);
}

/* ---------- Ekran görüntüleri + yayın önizlemesi ---------- */
function shots() {
  const dir = `${DIST}ekran-goruntuleri/`; mkdirSync(dir, { recursive: true });
  for (const m of MOODS) {
    const st = createStage({ mood: m.id }); st.state.fixedClock = '02:17';
    for (let i = 0; i < 30 * 9; i++) st.update(1 / 30);
    const c = createCanvas(W, H); st.render(c.getContext('2d'));
    writeFileSync(`${dir}${String(m.num).padStart(2, '0')}-${m.id}.png`, c.toBuffer('image/png'));
  }
  console.log(`${MOODS.length} ekran görüntüsü → dist/ekran-goruntuleri/`);
}

function onizleme() {
  // TEMSİLİ canlı yayın önizlemesi: TikTok'un gerçek arayüzü/logosu DEĞİLDİR; yalnızca tipik
  // canlı yayın kaplamalarının (üst bilgi, sağ butonlar, alt yorum akışı) nereye düştüğünü gösterir.
  const st = createStage({ mood: 'huzur' }); st.state.fixedClock = '02:17';
  for (let i = 0; i < 30 * 10; i++) st.update(1 / 30);
  st.gift('kelebek', { user: 'Zeynep_34', source: 'test' }); for (let i = 0; i < 60; i++) st.update(1 / 30);
  const c = createCanvas(W, H), ctx = c.getContext('2d'); st.render(ctx);
  ctx.save(); ctx.textBaseline = 'middle';
  // üst sol: yayıncı kartı
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; roundRect(ctx, 24, 40, 360, 84, 42); ctx.fill();
  ctx.fillStyle = '#6d63db'; ctx.beginPath(); ctx.arc(66, 82, 32, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = `700 30px ${FONT}`; ctx.fillText('MOOD WORLD', 112, 70);
  ctx.font = `500 22px ${FONT}`; ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillText('canlı yayın', 112, 100);
  ctx.fillStyle = '#ff3b5c'; roundRect(ctx, 880, 52, 110, 50, 12); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = `800 26px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('CANLI', 935, 77);
  // sağ butonlar
  for (const [i, lbl] of [[0, 'beğen'], [1, 'hediye'], [2, 'paylaş']]) {
    const y = 1360 + i * 130; ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.arc(1010, y, 44, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = `600 20px ${FONT}`; ctx.fillText(lbl, 1010, y + 66);
  }
  heart(ctx, 1010, 1360, 16, '#fff');
  // alt sol: yorum akışı (örnek)
  ctx.textAlign = 'left';
  const cm = [['Elif', '!kedi'], ['Mert', 'huzur modu çok iyi'], ['Çağrı', '!2'], ['Şule', 'İstanbul yağmuru…'], ['Zeynep_34', 'kelebek gönderdi']];
  cm.forEach(([u, s], i) => {
    const y = 1440 + i * 70; ctx.fillStyle = 'rgba(0,0,0,0.3)'; roundRect(ctx, 24, y - 28, 600, 56, 28); ctx.fill();
    ctx.fillStyle = '#ffd36b'; ctx.font = `700 26px ${FONT}`; ctx.fillText(u, 46, y);
    const w = ctx.measureText(u).width; ctx.fillStyle = '#fff'; ctx.font = `500 26px ${FONT}`; ctx.fillText(s, 60 + w, y);
  });
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; roundRect(ctx, 24, 1800, 760, 70, 35); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.font = `500 28px ${FONT}`; ctx.fillText('Yorum ekle…', 56, 1835);
  // uyarı bandı
  ctx.fillStyle = 'rgba(140,70,20,0.9)'; roundRect(ctx, 140, 560, 800, 96, 20); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = `700 26px ${FONT}`;
  ctx.fillText('TEMSİLİ ÖNİZLEME — TikTok arayüzü değildir', W / 2, 592);
  ctx.font = `500 22px ${FONT}`; ctx.fillText('Gerçek yerleşim cihaza/sürüme göre değişir · yorumlar örnektir', W / 2, 626);
  ctx.restore();
  writeFileSync(`${DIST}canli-yayin-onizleme.png`, c.toBuffer('image/png'));
  console.log('önizleme → dist/canli-yayin-onizleme.png');
}

mkdirSync(DIST, { recursive: true });
if (mode === 'shots') shots();
else if (mode === 'gunduz-shots') dayShots();
else if (mode === 'gunduz') { mkdirSync(`${DIST}gunduz/`, { recursive: true }); for (const id of (process.argv[3] || DAY_MOODS.join(',')).split(',')) await renderVideo(dayClip(id), `gunduz/${DAY_MOODS.indexOf(id) + 1}-${id}-demo-20sn`); }
else if (mode === 'gunduz-tur') { mkdirSync(`${DIST}gunduz/`, { recursive: true }); await renderVideo(dayTour(), 'gunduz/MOOD_WORLD_ogle_yayini_tanitim'); }
else if (mode === 'onizleme') onizleme();
else {
  const map = { promo30: [promo30, 'MOOD_WORLD_tanitim_30sn'], demo5: [demo5, 'MOOD_WORLD_20_mod_demo_5dk'], prova10: [prova10, 'MOOD_WORLD_canli_prova_10dk'] };
  const [fn, name] = map[mode];
  await renderVideo(fn(), name);
}
