// Karakter tasarım dosyası, sprite sayfaları ve PNG ikonları üretir.
// Çalıştır: cd tools && node make-assets.mjs
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { writeFileSync, readFileSync } from 'node:fs';
import { drawSitting, drawBack, drawSide, drawLying } from '../src/characters/hero.js';
import { createCat, drawCat } from '../src/characters/cat.js';

const OUT = new URL('../assets/', import.meta.url);
const save = (c, rel) => writeFileSync(new URL(rel, OUT), c.toBuffer('image/png'));
const base = { t: 0, eyeOpen: 1, blink: 0, lid: 0, smile: 0.2, brow: 0, mouthOpen: 0, lookX: 0, lookY: 0, tilt: 0, tears: 0, music: 0, breathAmt: 0, hold: 'none', sip: 0, blushBoost: 0 };
const title = (ctx, text, x, y, size = 30) => { ctx.fillStyle = '#ecebff'; ctx.font = `700 ${size}px "Segoe UI", sans-serif`; ctx.textAlign = 'center'; ctx.fillText(text, x, y); };

/* 1) Karakter tasarım dosyası: ön / yan / arka + ifadeler + kedi */
{
  const c = createCanvas(2400, 2200), ctx = c.getContext('2d');
  ctx.fillStyle = '#1a2047'; ctx.fillRect(0, 0, 2400, 2200);
  title(ctx, 'MOOD WORLD — Karakter Tasarım Dosyası: "Ay" ve kedisi "Simit"', 1200, 80, 52);
  title(ctx, 'Mor ten · yuvarlak yüz · hilalli koyu örgü bere · büyük kulaklık · kalın doğal kontur · lacivert/mor/koyu yeşil palet', 1200, 135, 28);
  const views = [['Ön', drawSitting, 420], ['Yan', drawSide, 1200], ['Arka', drawBack, 1980]];
  for (const [name, fn, x] of views) { fn(ctx, x, 420, base); title(ctx, name, x, 800); }
  const exprs = [
    ['Nötr', {}], ['Mutlu', { smile: 0.9 }], ['Huzurlu (göz kapalı)', { eyeOpen: 0.05, smile: 0.7 }], ['Düşünceli', { lid: 0.45, smile: -0.25, brow: 0.4, lookY: -0.5 }],
    ['Kaygılı', { brow: 0.7, smile: -0.3 }], ['Hüzünlü', { tears: 1, smile: -0.4, brow: 0.5, t: 0.4 }], ['Uykulu', { eyeOpen: 0.05, smile: 0 }], ['Şaşkın', { mouthOpen: 0.8 }],
  ];
  exprs.forEach(([name, o], i) => {
    const x = 220 + (i % 4) * 400 + 100, y = 1000 + Math.floor(i / 4) * 520;
    ctx.save(); ctx.translate(x, y); ctx.scale(0.75, 0.75); ctx.translate(-x, -y);
    drawSitting(ctx, x, y + 60, { ...base, ...o }); ctx.restore();
    title(ctx, name, x, y + 300, 26);
  });
  const cats = [['Uyuyor', 'sleep'], ['Oturuyor', 'sit'], ['Yürüyor', 'walk']];
  cats.forEach(([name, pose], i) => {
    const cat = { ...createCat(), x: 2050, y: 1080 + i * 360, pose, face: -1, walk: 1.2, purr: 0, yawn: 0 };
    drawCat(ctx, cat, 0.5); title(ctx, 'Simit — ' + name, 2050, 1140 + i * 360, 26);
  });
  ctx.fillStyle = '#a7a3d6'; ctx.font = '22px "Segoe UI", sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('Palet: ten #6d63db · bere #1d2347 · hilal #f3dfa0 · kulaklık #2f6b5c · kazak #2d5547 · kontur #141225 · kedi #f4f1ee / #8e8ea3', 60, 2160);
  save(c, 'design/karakter-tasarim-dosyasi.png');
}

/* 2) Sprite sayfaları (referans/dışa aktarım; çalışma anında vektör çizim kullanılır) */
function sheet(file, frames, w, h, draw) {
  const c = createCanvas(w * frames, h), ctx = c.getContext('2d');
  for (let i = 0; i < frames; i++) { ctx.save(); ctx.beginPath(); ctx.rect(i * w, 0, w, h); ctx.clip(); draw(ctx, i, i * w); ctx.restore(); }
  save(c, file);
}
const S = 0.55;
const scaled = (ctx, ox, fn) => { ctx.translate(ox + 200, 260); ctx.scale(S, S); fn(); };
sheet('sprites/ay-goz-kirpma-8kare.png', 8, 400, 520, (ctx, i, ox) => scaled(ctx, ox, () => drawSitting(ctx, 0, 120, { ...base, blink: Math.sin((i / 7) * Math.PI) })));
sheet('sprites/ay-nefes-12kare.png', 12, 400, 520, (ctx, i, ox) => scaled(ctx, ox, () => drawSitting(ctx, 0, 120, { ...base, breathAmt: 1, t: (i / 12) * (2 * Math.PI / 1.3) })));
sheet('sprites/ay-cay-yudumlama-12kare.png', 12, 400, 520, (ctx, i, ox) => scaled(ctx, ox, () => drawSitting(ctx, 0, 120, { ...base, hold: 'tea', smile: 0.7, sip: Math.sin((i / 11) * Math.PI), eyeOpen: Math.sin((i / 11) * Math.PI) > 0.6 ? 0.05 : 0.9, t: i / 12 })));
sheet('sprites/ay-el-sallama-8kare.png', 8, 400, 520, (ctx, i, ox) => scaled(ctx, ox, () => drawSitting(ctx, 0, 120, { ...base, hold: 'wave', smile: 0.9, t: (i / 8) * (2 * Math.PI / 9) })));
sheet('sprites/ay-yatar-6kare.png', 6, 400, 400, (ctx, i, ox) => { ctx.translate(ox + 200, 200); ctx.scale(S, S); drawLying(ctx, 0, 0, { ...base, eyeOpen: 1 - i / 5 + 0.05, lid: 0.3 }); });
sheet('sprites/simit-yurume-8kare.png', 8, 300, 260, (ctx, i, ox) => drawCat(ctx, { ...createCat(), x: ox + 150, y: 220, pose: 'walk', face: 1, walk: (i / 8) * Math.PI * 2 }, i / 8));
sheet('sprites/simit-kuyruk-12kare.png', 12, 300, 300, (ctx, i, ox) => drawCat(ctx, { ...createCat(), x: ox + 140, y: 280, pose: 'sit', face: -1, purr: 0, yawn: 0 }, (i / 12) * (2 * Math.PI / 2.2)));
sheet('sprites/simit-esneme-8kare.png', 8, 300, 300, (ctx, i, ox) => drawCat(ctx, { ...createCat(), x: ox + 140, y: 280, pose: 'sit', face: -1, purr: 0, yawn: 1 - i / 7 }, 0));

/* 3) PNG ikonlar (iOS ana ekran için apple-touch-icon gerekir) */
const svg = await loadImage(readFileSync(new URL('icons/icon.svg', OUT)));
for (const [n, f] of [[180, 'icons/apple-touch-icon.png'], [192, 'icons/icon-192.png'], [512, 'icons/icon-512.png']]) {
  const c = createCanvas(n, n); c.getContext('2d').drawImage(svg, 0, 0, n, n); save(c, f);
}
console.log('varlıklar üretildi');
