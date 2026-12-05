// Profil görselleri: uygulamanın kendi sahnesinden (src/) üretilir.
//   dist/marka/profil-1080.png  — profil fotoğrafı (kare; TikTok daire olarak keser, önemli kısım ortada)
//   dist/marka/canli-kapak-1080x1440.png — CANLI yayın kapağı (3:4)
//   dist/marka/banner-1500x500.png — geniş banner (TikTok profilinde banner yok; YouTube/X/Discord vb. için)
import { createCanvas } from '@napi-rs/canvas';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createStage } from '../src/engine/stage.js';
import { W, H } from '../src/engine/util.js';

const OUT = fileURLToPath(new URL('../dist/marka/', import.meta.url));
mkdirSync(OUT, { recursive: true });
const FONT = '"Trebuchet MS", "Segoe UI", sans-serif';

function scene(mood, cam, secs = 9, ui = false) {
  const st = createStage({ mood }); st.state.fixedClock = '02:17';
  st.state.ui.show = ui;
  for (let i = 0; i < 30 * secs; i++) st.update(1 / 30);
  st.state.camera = cam;
  const c = createCanvas(W, H); st.render(c.getContext('2d'));
  return c;
}
function text(ctx, s, x, y, size, color, weight = 800, align = 'left') {
  ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = size * 0.25; ctx.fillStyle = color; ctx.fillText(s, x, y); ctx.shadowBlur = 0;
}

function moon(ctx, x, y, r) { // hilal (emoji yazı tipinde yok)
  ctx.save(); ctx.fillStyle = '#f3dfa0';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  ctx.beginPath(); ctx.rect(x - r * 2, y - r * 2, r * 4, r * 4); ctx.arc(x + r * 0.45, y - r * 0.25, r * 0.85, 0, Math.PI * 2, true); ctx.fill('evenodd'); ctx.restore();
}

// 1) Profil fotoğrafı: karakter + kedi yakın plan (Huzur modu: çay, mırlayan kedi, sıcak ışık)
{
  const src = scene('huzur', { zoom: 1.7, x: 600, y: 1190 });
  const c = createCanvas(1080, 1080), ctx = c.getContext('2d');
  ctx.drawImage(src, 0, 360, 1080, 1080, 0, 0, 1080, 1080);
  writeFileSync(`${OUT}profil-1080.png`, c.toBuffer('image/png'));
}

// 2) CANLI kapak 3:4: sahne + logo + slogan
{
  const src = scene('huzur', { zoom: 1.25, x: 540, y: 1000 });
  const c = createCanvas(1080, 1440), ctx = c.getContext('2d');
  ctx.drawImage(src, 0, 240, 1080, 1440, 0, 0, 1080, 1440);
  const g = ctx.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, 'rgba(5,6,26,0.85)'); g.addColorStop(1, 'rgba(5,6,26,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 420);
  const g2 = ctx.createLinearGradient(0, 1120, 0, 1440); g2.addColorStop(0, 'rgba(5,6,26,0)'); g2.addColorStop(1, 'rgba(5,6,26,0.9)');
  ctx.fillStyle = g2; ctx.fillRect(0, 1120, 1080, 320);
  text(ctx, 'MOOD WORLD', 600, 120, 96, '#f3dfa0', 900, 'center'); moon(ctx, 228, 118, 36);
  text(ctx, 'Herkes uyur, bazı zihinler susmaz.', 540, 220, 46, '#ffffff', 700, 'center');
  text(ctx, '30 ruh hali · Kontrol sende', 540, 1320, 54, '#f3dfa0', 800, 'center');
  writeFileSync(`${OUT}canli-kapak-1080x1440.png`, c.toBuffer('image/png'));
}

// 3) Geniş banner 1500×500: pencere, yağmur, karakter; solda yazı
{
  const src = scene('dusunce', { zoom: 1, x: 540, y: 960 }, 10);
  const c = createCanvas(1500, 500), ctx = c.getContext('2d');
  ctx.fillStyle = '#0b0d26'; ctx.fillRect(0, 0, 1500, 500);
  // sahnenin pencere + karakter bandını sağa yerleştir
  const k = 500 / 1000; // 1000 sahne pikseli yüksekliği → 500
  ctx.drawImage(src, 0, 560, 1080, 1000, 1500 - 1080 * k - 20, 0, 1080 * k, 500);
  const fade = ctx.createLinearGradient(560, 0, 900, 0); fade.addColorStop(0, '#0b0d26'); fade.addColorStop(1, 'rgba(11,13,38,0)');
  ctx.fillStyle = fade; ctx.fillRect(560, 0, 340, 500);
  // sol: yağmur çizgileri + yazı
  ctx.strokeStyle = 'rgba(190,210,255,0.18)'; ctx.lineWidth = 2;
  for (let i = 0; i < 70; i++) { const x = (i * 97) % 900, y = (i * 53) % 500; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 24); ctx.stroke(); }
  text(ctx, 'MOOD WORLD', 150, 175, 104, '#f3dfa0', 900); moon(ctx, 95, 172, 34);
  text(ctx, 'Herkes uyur, bazı zihinler susmaz.', 84, 275, 40, '#ffffff', 700);
  text(ctx, '30 ruh hali · Bir dünya · Kontrol sende', 84, 345, 32, '#c9c2ff', 600);
  writeFileSync(`${OUT}banner-1500x500.png`, c.toBuffer('image/png'));
}
console.log('marka görselleri → dist/marka/');
