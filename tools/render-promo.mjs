// 40 sn, 1080x1920, 30 FPS tanıtım videosu: canlı uygulamayla aynı çizim kodu + prosedürel özgün ses.
// Çalıştır: cd tools && node render-promo.mjs   (ffmpeg PATH'te olmalı)
import { createCanvas } from '@napi-rs/canvas';
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { createStage } from '../src/engine/stage.js';
import { drivePromo, drawPromoOverlay, PROMO_LEN } from '../src/moods/promo.js';

const FPS = 30, N = PROMO_LEN * FPS, SR = 44100;
const out = new URL('../dist/', import.meta.url);
const wavPath = new URL('promo-audio.wav', out), mp4Path = new URL('MOOD_WORLD_tanitim_40sn.mp4', out);

/* ---- Ses: yağmur, saat, mırıltı, ambient pad, son çan ---- */
function makeAudio() {
  const len = SR * PROMO_LEN, L = new Float32Array(len), R = new Float32Array(len);
  let hp = 0, lpPrev = 0, brown = 0, seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
  const seg = (t, a, b, f = 1.5) => Math.min(1, Math.max(0, (t - a) * f)) * Math.min(1, Math.max(0, (b - t) * f));
  const chords = [[220, 261.6, 329.6], [196, 246.9, 293.7], [174.6, 220, 261.6], [196, 246.9, 329.6]];
  for (let i = 0; i < len; i++) {
    const t = i / SR, w = rnd();
    hp = 0.97 * (hp + w - lpPrev); lpPrev = w;            // yüksek geçiren → yağmur
    brown = (brown + 0.02 * w) / 1.02;                     // kahverengi gürültü
    const rainLvl = 0.35 * seg(t, 0, 16, 1) + 0.5 * seg(t, 8, 24, 1) + 0.15 * seg(t, 24, 32, 1);
    let s = hp * 0.09 * rainLvl;
    // saat tıkı (8–16 sn)
    const ft = t % 1; if (t > 8 && t < 16 && ft < 0.02) s += Math.sin(2 * Math.PI * 2400 * t) * Math.exp(-ft * 300) * 0.12;
    // mırıltı (20–33 sn)
    const purr = seg(t, 20, 33, 0.7) * (0.6 + 0.4 * Math.sin(2 * Math.PI * 0.45 * t));
    s += brown * 3 * purr * (0.5 + 0.5 * Math.sin(2 * Math.PI * 24 * t)) * 0.5;
    // pad
    const ch = chords[Math.floor(t / 5) % 4], env = 0.5 - 0.5 * Math.cos(2 * Math.PI * ((t % 5) / 5));
    let pad = 0; for (const f of ch) pad += Math.sin(2 * Math.PI * f * t) * 0.6 + Math.sin(2 * Math.PI * f * 2.002 * t) * 0.15;
    s += pad * env * 0.035 * (0.6 + 0.6 * seg(t, 24, 41, 0.5));
    // çanlar (36.2 ve 37.4 sn)
    for (const [bt, f] of [[36.2, 784], [36.45, 1046.5], [37.4, 659.3], [37.65, 987.8]]) if (t > bt) s += Math.sin(2 * Math.PI * f * (t - bt)) * Math.exp(-(t - bt) * 2) * 0.08;
    const fade = Math.min(1, t / 1.5, (PROMO_LEN - t) / 1.5);
    L[i] = s * fade; R[i] = s * fade * (0.92 + 0.08 * Math.sin(t * 0.7));
  }
  const buf = Buffer.alloc(44 + len * 4);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + len * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(len * 4, 40);
  for (let i = 0; i < len; i++) { buf.writeInt16LE(Math.max(-1, Math.min(1, L[i])) * 32000 | 0, 44 + i * 4); buf.writeInt16LE(Math.max(-1, Math.min(1, R[i])) * 32000 | 0, 46 + i * 4); }
  writeFileSync(wavPath, buf);
}
makeAudio();

/* ---- Görüntü ---- */
const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', '1080x1920', '-r', String(FPS), '-i', '-',
  '-i', wavPath.pathname.replace(/^\/([A-Za-z]:)/, '$1'), '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p',
  '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', '-shortest', mp4Path.pathname.replace(/^\/([A-Za-z]:)/, '$1')], { stdio: ['pipe', 'inherit', 'inherit'] });
const canvas = createCanvas(1080, 1920), ctx = canvas.getContext('2d');
const stage = createStage({ mood: 'dusunce' });
stage.state.fixedClock = '02:17';
for (let i = 0; i < 60; i++) stage.update(1 / FPS); // ısınma
stage.state.t = 0; stage.state.moodStart = 0;
const write = (b) => new Promise((r) => (ff.stdin.write(b) ? r() : ff.stdin.once('drain', r)));
for (let f = 0; f < N; f++) {
  const t = f / FPS;
  drivePromo(stage, t);
  stage.update(1 / FPS);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  stage.render(ctx);
  drawPromoOverlay(ctx, t);
  await write(Buffer.from(ctx.getImageData(0, 0, 1080, 1920).data.buffer));
  if (f % 150 === 0) console.log(`kare ${f}/${N}`);
}
ff.stdin.end();
ff.on('close', (code) => console.log(code === 0 ? 'MP4 hazır: dist/MOOD_WORLD_tanitim_40sn.mp4' : 'ffmpeg hata kodu ' + code));
