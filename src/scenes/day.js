// ☀️ ÖĞLEN YAYINI sahneleri: Kahve Molası, Okyanus Kaçamağı, Zen Bahçesi, Odak Odası, Bulut Rüyası.
// Gece odasıyla (room.js) aynı çizgi dili: kalın mürekkep kontur, düz renk, yumuşak ışık.
// Hepsi zamana bağlı döngüseldir (t sn): kesintisiz akar, rastgelelik yok (hash ile deterministik).
// Karakter (sit pozu, 470,1030) ve kedi (720,1330 / 690,1300) her sahnede bir oturma yüzeyine denk gelir.
import { W, TAU, hash, clamp, lerp, smooth, roundRect, rgb } from '../engine/util.js';
import { softShadow, drawCoffeeCup, drawSteam } from './room.js';

const INK = '#141225';
const TOP = -800, BOT = 2700; // uzun telefon ekranlarında üst/alt boşluk da dolu olsun

/* ---------------- Ortak parçalar ---------------- */
function vgrad(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
}
function cloud(ctx, x, y, s, fill = '#ffffff', shade = 'rgba(180,170,230,0.35)', outline = false) {
  const puffs = [[-60, 10, 42], [-20, -18, 52], [30, -10, 46], [70, 12, 36], [5, 18, 44]];
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (outline) { ctx.lineWidth = 6 / s; ctx.strokeStyle = INK; ctx.beginPath(); for (const [px, py, r] of puffs) { ctx.moveTo(px + r, py); ctx.arc(px, py, r, 0, TAU); } ctx.stroke(); }
  ctx.fillStyle = shade; ctx.beginPath(); for (const [px, py, r] of puffs) { ctx.moveTo(px + r, py + 8); ctx.arc(px, py + 8, r, 0, TAU); } ctx.fill();
  ctx.fillStyle = fill; ctx.beginPath(); for (const [px, py, r] of puffs) { ctx.moveTo(px + r, py); ctx.arc(px, py, r, 0, TAU); } ctx.fill();
  ctx.restore();
}
/** Soldan sağa akan, ekran dışına çıkınca diğer uçtan giren bulut sırası. */
function cloudRow(ctx, t, n, y0, y1, speed, s0, s1, fill, shade, seed = 0, outline = false) {
  const span = W + 600;
  for (let i = 0; i < n; i++) {
    const x = ((hash(i + seed) * span + t * speed * (0.7 + hash(i + seed + 7) * 0.6)) % span) - 300;
    cloud(ctx, x, lerp(y0, y1, hash(i + seed + 3)), lerp(s0, s1, hash(i + seed + 5)), fill, shade, outline);
  }
}
function sunGlow(ctx, x, y, r, a = 1, core = '#fff6d0') {
  const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 4);
  g.addColorStop(0, `rgba(255,244,200,${0.7 * a})`); g.addColorStop(1, 'rgba(255,244,200,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 4, 0, TAU); ctx.fill();
  ctx.save(); ctx.fillStyle = core; ctx.globalAlpha *= a; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}
function leaf(ctx, x, y, len, wid, ang, fill) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.fillStyle = fill;
  ctx.beginPath(); ctx.ellipse(len / 2, 0, len / 2, wid, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
}
function butterfly(ctx, x, y, s, t, c1, c2) {
  const f = Math.abs(Math.sin(t * 14)) * 0.8 + 0.2;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 2.5; ctx.strokeStyle = INK;
  for (const d of [-1, 1]) {
    ctx.save(); ctx.scale(d * f, 1);
    ctx.fillStyle = c1; ctx.beginPath(); ctx.ellipse(12, -8, 13, 10, -0.5, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = c2; ctx.beginPath(); ctx.ellipse(9, 8, 8, 7, 0.4, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = INK; ctx.fillRect(-2, -12, 4, 24);
  ctx.restore();
}
function sparkleAt(ctx, x, y, s) {
  ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s * 0.25, y - s * 0.25); ctx.lineTo(x + s, y); ctx.lineTo(x + s * 0.25, y + s * 0.25);
  ctx.lineTo(x, y + s); ctx.lineTo(x - s * 0.25, y + s * 0.25); ctx.lineTo(x - s, y); ctx.lineTo(x - s * 0.25, y - s * 0.25); ctx.closePath(); ctx.fill();
}
function heartPath(ctx, x, y, s) {
  ctx.beginPath(); ctx.moveTo(x, y + s * 0.9);
  ctx.bezierCurveTo(x - s * 1.6, y - s * 0.2, x - s * 0.6, y - s * 1.3, x, y - s * 0.4);
  ctx.bezierCurveTo(x + s * 0.6, y - s * 1.3, x + s * 1.6, y - s * 0.2, x, y + s * 0.9); ctx.closePath();
}

/* =========================================================================
   1) KAHVE MOLASI — güneşli kafe: kemerli pencere, sokak, tezgâh, minder
   ========================================================================= */
function cafe(ctx, t) {
  // duvar + lambri
  ctx.fillStyle = vgrad(ctx, TOP, 1240, [[0, '#f7e3c8'], [1, '#ecc9a0']]); ctx.fillRect(0, TOP, W, 1240 - TOP);
  ctx.fillStyle = '#c98f62'; ctx.fillRect(0, 980, W, 260);
  ctx.strokeStyle = 'rgba(90,50,30,0.35)'; ctx.lineWidth = 4;
  for (let x = 30; x < W; x += 110) { ctx.strokeRect(x, 1000, 80, 220); }
  // zemin: dama karo
  const fy = 1240;
  for (let r = 0; r < 14; r++) for (let c = 0; c < 10; c++) {
    ctx.fillStyle = (r + c) % 2 ? '#efe0c8' : '#c9a07a'; ctx.fillRect(c * 110, fy + r * 110, 110, 110);
  }
  ctx.fillStyle = 'rgba(80,40,20,0.12)'; ctx.fillRect(0, fy, W, 40);

  // kemerli pencere
  const wx = 70, wy = 170, ww = 560, wh = 760;
  ctx.save();
  ctx.beginPath(); ctx.moveTo(wx, wy + wh); ctx.lineTo(wx, wy + ww / 2); ctx.arc(wx + ww / 2, wy + ww / 2, ww / 2, Math.PI, 0); ctx.lineTo(wx + ww, wy + wh); ctx.closePath();
  ctx.save(); ctx.clip();
  ctx.fillStyle = vgrad(ctx, wy, wy + wh, [[0, '#7cc6f5'], [0.7, '#cdeefc'], [1, '#e9f7ff']]); ctx.fillRect(wx, wy, ww, wh);
  sunGlow(ctx, wx + ww * 0.78, wy + 150, 46, 1);
  cloudRow(ctx, t, 4, wy + 120, wy + 330, 9, 0.55, 0.9, '#ffffff', 'rgba(150,190,230,0.35)', 2);
  // karşı sokak: pastel cepheler + tente
  const cols = ['#f2a7a0', '#f7d58b', '#9fd3c7', '#c6b5f0', '#f4b483'];
  for (let i = 0; i < 6; i++) {
    const bx = wx - 30 + i * 105, bh = 260 + hash(i + 2) * 120, by = wy + wh - bh;
    ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(bx, by, 100, bh);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let k = 0; k < 3; k++) for (let j = 0; j < 2; j++) ctx.fillRect(bx + 16 + j * 42, by + 24 + k * 70, 26, 40);
  }
  // ağaçlar (rüzgârda hafif salınır)
  for (let i = 0; i < 3; i++) {
    const tx = wx + 90 + i * 190, ty = wy + wh - 150, sw = Math.sin(t * 0.8 + i) * 6;
    ctx.fillStyle = '#7a5236'; ctx.fillRect(tx - 9, ty, 18, 150);
    ctx.fillStyle = '#5fae5c'; ctx.beginPath(); ctx.arc(tx + sw, ty - 30, 70, 0, TAU); ctx.arc(tx - 50 + sw, ty + 10, 50, 0, TAU); ctx.arc(tx + 55 + sw, ty + 5, 52, 0, TAU); ctx.fill();
  }
  // sokaktan geçen bisikletli (24 sn'de bir)
  const bxk = ((t * 60) % 1440) - 200 + wx;
  if (bxk < wx + ww + 60) {
    const by = wy + wh - 40; ctx.strokeStyle = '#3a3550'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(bxk, by, 18, 0, TAU); ctx.arc(bxk + 60, by, 18, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bxk, by); ctx.lineTo(bxk + 28, by - 30); ctx.lineTo(bxk + 60, by); ctx.stroke();
    ctx.fillStyle = '#e46a5e'; ctx.fillRect(bxk + 18, by - 80, 22, 44); ctx.fillStyle = '#f2c9a0'; ctx.beginPath(); ctx.arc(bxk + 29, by - 94, 13, 0, TAU); ctx.fill();
  }
  ctx.restore();
  // pencere çerçevesi + kayıtlar
  ctx.lineWidth = 16; ctx.strokeStyle = '#8a5a3c'; ctx.stroke();
  ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = '#8a5a3c'; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.moveTo(wx, wy + 470); ctx.lineTo(wx + ww, wy + 470); ctx.stroke();
  // tente (pencere üstü), çizgili
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 ? '#fff4e6' : '#d9584a';
    ctx.beginPath(); ctx.moveTo(wx - 30 + i * 77.5, wy - 30); ctx.lineTo(wx - 30 + (i + 1) * 77.5, wy - 30);
    ctx.lineTo(wx - 30 + (i + 1) * 77.5, wy + 10); ctx.quadraticCurveTo(wx - 30 + (i + 0.5) * 77.5, wy + 40, wx - 30 + i * 77.5, wy + 10); ctx.closePath(); ctx.fill();
  }
  ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.strokeRect(wx - 30, wy - 30, 620, 40);

  // sarkan lambalar
  for (const [lx, ly] of [[730, 520]]) {
    ctx.strokeStyle = '#3a2a24'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(lx, TOP); ctx.lineTo(lx, ly); ctx.stroke();
    ctx.fillStyle = '#2f6b5c'; ctx.lineWidth = 6; ctx.strokeStyle = INK;
    ctx.beginPath(); ctx.moveTo(lx - 60, ly + 60); ctx.quadraticCurveTo(lx, ly - 30, lx + 60, ly + 60); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,230,160,0.9)'; ctx.beginPath(); ctx.arc(lx, ly + 62, 16, 0, Math.PI); ctx.fill();
  }
  // tezgâh + espresso makinesi
  ctx.lineWidth = 6; ctx.strokeStyle = INK;
  ctx.fillStyle = '#7b4c33'; roundRect(ctx, 760, 1110, 360, 360, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e9d2b4'; roundRect(ctx, 745, 1090, 380, 30, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#c4ccd8'; roundRect(ctx, 860, 950, 190, 140, 16); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#4a5068'; roundRect(ctx, 880, 980, 150, 30, 8); ctx.fill();
  ctx.fillStyle = '#e46a5e'; ctx.beginPath(); ctx.arc(1015, 1040, 10, 0, TAU); ctx.fill();
  drawCoffeeCup(ctx, 945, 1090, 0.6, t, 0);
  // makine buharı: 12 sn'de bir fıss
  const ph = t % 12; if (ph < 3) drawSteam(ctx, 905, 960, t * 2, Math.sin((ph / 3) * Math.PI));

  // pencere minderi (karakter + kedi burada oturur)
  ctx.fillStyle = '#9c6a48'; roundRect(ctx, -30, 1290, 880, 230, 20); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d96d58'; roundRect(ctx, -30, 1238, 880, 76, 34); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 4;
  for (let x = 180; x < 840; x += 220) { ctx.beginPath(); ctx.moveTo(x, 1246); ctx.lineTo(x, 1306); ctx.stroke(); }
  // yastık
  ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.fillStyle = '#f2c66b';
  ctx.beginPath(); ctx.ellipse(110, 1200, 90, 64, -0.2, 0, TAU); ctx.fill(); ctx.stroke();
  // yuvarlak masa (ön sağ): kruvasan + küçük vazo
  softShadow(ctx, 930, 1690, 150, 24, 0.3);
  ctx.fillStyle = '#5a3a2a'; ctx.fillRect(918, 1420, 24, 260); ctx.strokeRect(918, 1420, 24, 260);
  ctx.beginPath(); ctx.ellipse(930, 1684, 80, 16, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f4ead8'; ctx.beginPath(); ctx.ellipse(930, 1410, 150, 36, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(890, 1400, 56, 14, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e0a050'; ctx.beginPath(); ctx.ellipse(890, 1388, 40, 18, 0.1, Math.PI, 0); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#9fd3c7'; roundRect(ctx, 975, 1340, 34, 56, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ff8fb0'; ctx.beginPath(); ctx.arc(992 + Math.sin(t) * 2, 1318, 16, 0, TAU); ctx.fill(); ctx.stroke();
  // saksı (sol alt)
  ctx.fillStyle = '#b5583f'; roundRect(ctx, 40, 1600, 130, 120, 14); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 5;
  for (let k = 0; k < 7; k++) leaf(ctx, 105, 1600, 130, 22, -Math.PI / 2 + (k - 3) * 0.33 + Math.sin(t * 0.9 + k) * 0.05, '#4f9a5a');
}
function cafeAmbient(ctx, t) {
  // pencereden süzülen ışık ve havada toz zerreleri
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(200, 300, 700, 1500);
  g.addColorStop(0, 'rgba(255,220,150,0.16)'); g.addColorStop(1, 'rgba(255,220,150,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(120, 400); ctx.lineTo(600, 360); ctx.lineTo(1000, 1700); ctx.lineTo(300, 1760); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,240,200,0.55)';
  for (let i = 0; i < 26; i++) {
    const x = 200 + hash(i) * 650 + Math.sin(t * 0.3 + i) * 30, y = 500 + ((hash(i + 9) * 1100 + t * (6 + hash(i) * 8)) % 1100);
    ctx.beginPath(); ctx.arc(x, y, 2 + hash(i + 3) * 2.5, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

/* =========================================================================
   2) OKYANUS KAÇAMAĞI — gökyüzü, ufuk, dalgalar, kumsal, palmiye
   ========================================================================= */
const SEA_Y = 980, SHORE_Y = 1470;
function ocean(ctx, t) {
  ctx.fillStyle = vgrad(ctx, TOP, SEA_Y, [[0, '#3f9fe6'], [0.6, '#8fd2fa'], [1, '#d8f2ff']]); ctx.fillRect(0, TOP, W, SEA_Y - TOP);
  sunGlow(ctx, 790, 560, 58, 1);
  cloudRow(ctx, t, 5, 380, 820, 7, 0.7, 1.3, '#ffffff', 'rgba(140,190,235,0.4)', 11);
  // uzak ada
  ctx.fillStyle = '#5f9fb0'; ctx.beginPath(); ctx.moveTo(-20, SEA_Y); ctx.quadraticCurveTo(120, SEA_Y - 90, 300, SEA_Y); ctx.fill();
  // deniz
  ctx.fillStyle = vgrad(ctx, SEA_Y, SHORE_Y, [[0, '#2b8fc9'], [1, '#56c7e3']]); ctx.fillRect(0, SEA_Y, W, SHORE_Y - SEA_Y + 40);
  // güneş yansıması (parıltı sütunu)
  ctx.fillStyle = 'rgba(255,250,220,0.8)';
  for (let i = 0; i < 40; i++) {
    const y = SEA_Y + 10 + hash(i) * 420, w = (1 - (y - SEA_Y) / 500) * 50 + 10;
    const a = 0.3 + 0.7 * Math.abs(Math.sin(t * 2 + i * 1.7));
    ctx.globalAlpha = a * 0.8; ctx.fillRect(790 + (hash(i + 4) - 0.5) * (y - SEA_Y) * 0.5 - w / 2, y, w, 4);
  }
  ctx.globalAlpha = 1;
  // dalga çizgileri (yukarıda ince, yakında kalın; yavaşça kayar)
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineCap = 'round';
  for (let r = 0; r < 9; r++) {
    const y = SEA_Y + 30 + r * r * 6 + r * 16, amp = 3 + r * 1.2, sp = 20 + r * 6;
    ctx.lineWidth = 2 + r * 0.6;
    for (let k = 0; k < 6; k++) {
      const x = ((k * 230 + r * 97 + t * sp) % 1300) - 110;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 30, y - amp, x + 60 + r * 6, y); ctx.stroke();
    }
  }
  // yelkenli (ufukta süzülür, ~110 sn tur)
  const sx = ((t * 12) % 1400) - 200, sy = SEA_Y - 4 + Math.sin(t * 1.2) * 2;
  ctx.lineWidth = 4; ctx.strokeStyle = INK;
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(sx, sy - 70); ctx.lineTo(sx, sy - 6); ctx.lineTo(sx + 44, sy - 6); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e46a5e'; ctx.beginPath(); ctx.moveTo(sx - 30, sy - 4); ctx.lineTo(sx + 56, sy - 4); ctx.lineTo(sx + 44, sy + 10); ctx.lineTo(sx - 20, sy + 10); ctx.closePath(); ctx.fill(); ctx.stroke();

  // kumsal + köpük (dalga ~9 sn'de bir kıyıya vurur; ses kanalıyla aynı tempo)
  const wave = 0.5 + 0.5 * Math.sin(t * 0.11 * TAU);
  ctx.fillStyle = '#f1d9a8'; ctx.fillRect(0, SHORE_Y, W, BOT - SHORE_Y);
  ctx.fillStyle = '#d9bd88'; // ıslak kum
  ctx.beginPath(); ctx.moveTo(0, SHORE_Y);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, SHORE_Y + 40 + 14 * Math.sin(x * 0.012 + 1));
  ctx.lineTo(W, SHORE_Y); ctx.closePath(); ctx.fill();
  const reach = SHORE_Y - 10 + wave * 46;
  ctx.fillStyle = 'rgba(86,199,227,0.9)';
  ctx.beginPath(); ctx.moveTo(0, SHORE_Y - 20);
  for (let x = 0; x <= W; x += 30) ctx.lineTo(x, reach + 10 * Math.sin(x * 0.02 + t * 0.8));
  ctx.lineTo(W, SHORE_Y - 20); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 9;
  ctx.beginPath(); for (let x = 0; x <= W; x += 30) { const y = reach + 10 * Math.sin(x * 0.02 + t * 0.8); x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
  // kumul + plaj havlusu (karakter burada oturur)
  ctx.lineWidth = 6; ctx.strokeStyle = INK;
  ctx.fillStyle = '#ecd09a'; ctx.beginPath(); ctx.ellipse(480, 1460, 560, 220, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#f6e2b8'; ctx.beginPath(); ctx.ellipse(480, 1470, 560, 200, 0, Math.PI, 0); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.moveTo(110, 1250); ctx.lineTo(870, 1250); ctx.lineTo(900, 1350); ctx.lineTo(80, 1350); ctx.closePath(); ctx.clip();
  for (let i = 0; i < 12; i++) { ctx.fillStyle = i % 2 ? '#ffffff' : '#2fb3b0'; ctx.fillRect(70 + i * 70, 1240, 70, 120); }
  ctx.restore();
  ctx.beginPath(); ctx.moveTo(110, 1250); ctx.lineTo(870, 1250); ctx.lineTo(900, 1350); ctx.lineTo(80, 1350); ctx.closePath(); ctx.stroke();
  // deniz kabuğu + deniz yıldızı
  ctx.fillStyle = '#ff9f80'; ctx.save(); ctx.translate(880, 1720); ctx.rotate(0.3);
  ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU, r = k % 2 ? 14 : 34; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.fillStyle = '#fff0e0'; ctx.beginPath(); ctx.moveTo(170, 1760); ctx.quadraticCurveTo(200, 1700, 240, 1760); ctx.closePath(); ctx.fill(); ctx.stroke();
  // palmiye (sol)
  const sw = Math.sin(t * 0.7) * 0.05;
  ctx.fillStyle = '#9a6a44'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-10, 1900); ctx.quadraticCurveTo(110, 1300, 120, 700); ctx.lineTo(160, 700); ctx.quadraticCurveTo(150, 1300, 60, 1900); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(60,30,10,0.35)'; ctx.lineWidth = 3;
  for (let y = 760; y < 1880; y += 60) { const x = 140 - (y - 700) * 0.08; ctx.beginPath(); ctx.moveTo(x - 22, y); ctx.lineTo(x + 18, y - 8); ctx.stroke(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 5;
  for (let k = 0; k < 7; k++) {
    const a = -2.9 + k * 0.5 + sw * (1 + k * 0.2);
    ctx.save(); ctx.translate(140, 700); ctx.rotate(a);
    ctx.fillStyle = k % 2 ? '#3f9a4f' : '#4fb35c';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(130, -60, 280, 30); ctx.quadraticCurveTo(140, 10, 0, 0); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = '#6b4a2a'; for (const [cx, cy] of [[130, 718], [160, 726]]) { ctx.beginPath(); ctx.arc(cx, cy, 16, 0, TAU); ctx.fill(); ctx.stroke(); }
}

/* =========================================================================
   3) ZEN BAHÇESİ — dağlar, bambu çit, çiçekli ağaç, taş fener, tırmıklı kum,
      ahşap veranda, nilüfer havuzu, bambu su oluğu, kelebekler
   ========================================================================= */
function zen(ctx, t) {
  ctx.fillStyle = vgrad(ctx, TOP, 1000, [[0, '#a9dcef'], [0.7, '#e6f4ee'], [1, '#f6f1e2']]); ctx.fillRect(0, TOP, W, 1000 - TOP);
  sunGlow(ctx, 300, 520, 44, 0.8, '#fffaf0');
  cloudRow(ctx, t, 3, 360, 600, 5, 0.6, 1, 'rgba(255,255,255,0.9)', 'rgba(170,210,220,0.3)', 21);
  // dağ katmanları (sis)
  for (const [y, c, f] of [[760, '#9fb9c9', 0.004], [840, '#b7cdd6', 0.006], [900, '#cfe0e0', 0.009]]) {
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, 1000);
    for (let x = 0; x <= W; x += 20) ctx.lineTo(x, y - 90 * Math.abs(Math.sin(x * f + y)) - 30 * Math.sin(x * f * 3));
    ctx.lineTo(W, 1000); ctx.closePath(); ctx.fill();
  }
  // bambu çit
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(60,50,20,0.55)';
  for (let x = -10; x < W; x += 34) {
    ctx.fillStyle = (x / 34) % 2 ? '#d8c58c' : '#cbb67a'; ctx.fillRect(x, 860, 30, 180); ctx.strokeRect(x, 860, 30, 180);
    ctx.beginPath(); ctx.moveTo(x, 920 + (x % 3) * 10); ctx.lineTo(x + 30, 920 + (x % 3) * 10); ctx.stroke();
  }
  ctx.fillStyle = '#7a6a3a'; ctx.fillRect(0, 900, W, 12); ctx.fillRect(0, 990, W, 12);
  // tırmıklı kum bahçesi
  ctx.fillStyle = '#ece7da'; ctx.fillRect(0, 1040, W, BOT - 1040);
  ctx.strokeStyle = 'rgba(150,140,120,0.35)'; ctx.lineWidth = 3;
  for (let y = 1060; y < BOT; y += 22) { ctx.beginPath(); for (let x = 0; x <= W; x += 30) { const yy = y + Math.sin(x * 0.01 + y * 0.02) * 4; x ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); } ctx.stroke(); }
  // kayalar + çevresinde halkalar
  for (const [rx, ry, r] of [[880, 1160, 70], [180, 1150, 46]]) {
    ctx.strokeStyle = 'rgba(150,140,120,0.45)'; ctx.lineWidth = 3;
    for (let k = 1; k <= 4; k++) { ctx.beginPath(); ctx.ellipse(rx, ry + 10, r + k * 22, (r + k * 22) * 0.35, 0, 0, TAU); ctx.stroke(); }
    ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.fillStyle = '#8a8f96';
    ctx.beginPath(); ctx.ellipse(rx, ry, r, r * 0.62, 0, Math.PI, 0); ctx.quadraticCurveTo(rx + r, ry + 14, rx, ry + 14); ctx.quadraticCurveTo(rx - r, ry + 14, rx - r, ry); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#6fa060'; ctx.beginPath(); ctx.ellipse(rx - r * 0.2, ry - r * 0.5, r * 0.5, r * 0.18, 0, 0, TAU); ctx.fill();
  }
  // çiçekli ağaç (sağ): gövde + pembe taç, hafif salınım
  ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.fillStyle = '#6a4a3a';
  ctx.beginPath(); ctx.moveTo(990, 1080); ctx.quadraticCurveTo(960, 800, 1010, 520); ctx.lineTo(1050, 520); ctx.quadraticCurveTo(1010, 820, 1050, 1080); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1000, 700); ctx.quadraticCurveTo(900, 640, 820, 560); ctx.stroke();
  const sw = Math.sin(t * 0.5) * 8;
  for (let i = 0; i < 14; i++) {
    const cx = 700 + hash(i + 31) * 420 + sw * hash(i), cy = 280 + hash(i + 40) * 330, r = 60 + hash(i + 50) * 50;
    ctx.fillStyle = i % 3 ? '#f7b8cc' : '#f39bb6'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill();
  }
  // taş fener (sol)
  ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.fillStyle = '#a3a6a8';
  roundRect(ctx, 70, 1080, 80, 120, 8); ctx.fill(); ctx.stroke();
  roundRect(ctx, 40, 1050, 140, 34, 8); ctx.fill(); ctx.stroke();
  roundRect(ctx, 60, 950, 100, 100, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = `rgba(255,220,140,${0.6 + 0.2 * Math.sin(t * 2)})`; ctx.fillRect(85, 975, 50, 50);
  ctx.fillStyle = '#a3a6a8'; ctx.beginPath(); ctx.moveTo(20, 955); ctx.lineTo(110, 890); ctx.lineTo(200, 955); ctx.closePath(); ctx.fill(); ctx.stroke();

  // nilüfer havuzu (sol ön) + koi balıkları
  ctx.fillStyle = '#5fa8b8'; ctx.beginPath(); ctx.ellipse(250, 1660, 240, 90, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.ellipse(250, 1660, 236, 86, 0, 0, TAU); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(20, 1590, 460, 18);
  for (let k = 0; k < 3; k++) {
    const a = t * (0.35 + k * 0.08) + k * 2.1, x = 250 + Math.cos(a) * 150, y = 1665 + Math.sin(a) * 45;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = k === 1 ? '#ffffff' : '#ff8a3c';
    ctx.beginPath(); ctx.ellipse(0, 0, 28, 11, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(-42, -10 + Math.sin(t * 8 + k) * 4); ctx.lineTo(-42, 10 + Math.sin(t * 8 + k) * 4); ctx.closePath(); ctx.fill();
    if (k === 1) { ctx.fillStyle = '#ff6a3c'; ctx.beginPath(); ctx.arc(6, -2, 6, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  ctx.restore();
  ctx.lineWidth = 4;
  for (const [lx, ly] of [[140, 1640], [360, 1690], [300, 1615]]) { ctx.fillStyle = '#5fae5c'; ctx.beginPath(); ctx.arc(lx, ly, 26, 0.4, TAU); ctx.lineTo(lx, ly); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#ffc0d4'; ctx.beginPath(); ctx.arc(146, 1630, 10, 0, TAU); ctx.fill();

  // bambu su oluğu (sağ ön): 8 sn'de dolar, devrilir, boşalır
  const c = t % 8, tilt = c < 6.5 ? -0.28 + (c / 6.5) * 0.1 : -0.18 + Math.sin(((c - 6.5) / 1.5) * Math.PI) * 0.6;
  ctx.lineWidth = 6; ctx.strokeStyle = INK;
  ctx.fillStyle = '#8a8f96'; ctx.beginPath(); ctx.ellipse(950, 1720, 110, 44, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#4f8fa0'; ctx.beginPath(); ctx.ellipse(950, 1712, 80, 26, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#9a8a50'; ctx.fillRect(900, 1540, 16, 170); ctx.strokeRect(900, 1540, 16, 170);
  ctx.save(); ctx.translate(908, 1560); ctx.rotate(tilt);
  ctx.fillStyle = '#b6c76a'; roundRect(ctx, -110, -16, 220, 32, 14); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#b6c76a'; roundRect(ctx, 760, 1470, 120, 26, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(160,220,240,0.9)';
  for (let k = 0; k < 4; k++) { const yy = 1500 + ((t * 120 + k * 15) % 60); ctx.beginPath(); ctx.arc(820, yy, 5, 0, TAU); ctx.fill(); }
  if (c > 6.5 && c < 7.6) { for (let k = 0; k < 6; k++) { const q = (c - 6.5) / 1.1; ctx.beginPath(); ctx.arc(1010 + k * 6, 1600 + q * 110 + k * 8, 5, 0, TAU); ctx.fill(); } }

  // ahşap veranda (karakter burada oturur)
  ctx.fillStyle = '#a0704a'; roundRect(ctx, -30, 1250, 900, 70, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7a5236'; ctx.fillRect(-30, 1320, 900, 70); ctx.strokeRect(-30, 1320, 900, 70);
  ctx.strokeStyle = 'rgba(60,30,10,0.35)'; ctx.lineWidth = 3;
  for (let x = 60; x < 860; x += 100) { ctx.beginPath(); ctx.moveTo(x, 1256); ctx.lineTo(x, 1318); ctx.stroke(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.fillStyle = '#5a3a26';
  for (const x of [20, 420, 800]) { ctx.fillRect(x, 1390, 40, 70); ctx.strokeRect(x, 1390, 40, 70); }
  // minder
  ctx.fillStyle = '#5f7fa8'; ctx.beginPath(); ctx.ellipse(470, 1300, 200, 36, 0, 0, TAU); ctx.fill(); ctx.stroke();
}
function zenAmbient(ctx, t) {
  const cols = [['#ffd36b', '#ff9f6b'], ['#a8d8ff', '#7fb0ff'], ['#ffb8d8', '#ff8fb0']];
  for (let i = 0; i < 3; i++) {
    const x = 540 + Math.sin(t * (0.21 + i * 0.05) + i * 2) * (360 - i * 60) + Math.sin(t * 0.9 + i) * 30;
    const y = 1000 + Math.sin(t * (0.33 + i * 0.07) + i) * 220 + Math.cos(t * 1.3 + i) * 20 + i * 90;
    butterfly(ctx, x, y, 1 + i * 0.15, t + i, cols[i][0], cols[i][1]);
  }
}

/* =========================================================================
   4) ODAK ODASI — modern çalışma odası, gündüz şehir manzarası, kitaplık,
      kanepe, yan masa (dizüstü, lamba, kupa, dijital saat)
   ========================================================================= */
function focus(ctx, t, env) {
  ctx.fillStyle = vgrad(ctx, TOP, 1240, [[0, '#e9eef4'], [1, '#d3dbe5']]); ctx.fillRect(0, TOP, W, 1240 - TOP);
  // zemin: açık ahşap parke
  ctx.fillStyle = '#d8b48c'; ctx.fillRect(0, 1240, W, BOT - 1240);
  ctx.strokeStyle = 'rgba(120,80,40,0.25)'; ctx.lineWidth = 3;
  for (let y = 1240; y < BOT; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); for (let x = (y / 60) % 2 ? 0 : 120; x < W; x += 240) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 60); ctx.stroke(); } }
  // halı
  ctx.fillStyle = '#e8e2d6'; ctx.beginPath(); ctx.ellipse(520, 1700, 480, 110, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(90,110,140,0.35)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(520, 1700, 410, 80, 0, 0, TAU); ctx.stroke();
  // büyük pencere + şehir
  const wx = 60, wy = 160, ww = 640, wh = 840;
  ctx.save(); ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();
  ctx.fillStyle = vgrad(ctx, wy, wy + wh, [[0, '#86c8f7'], [1, '#d9f0ff']]); ctx.fillRect(wx, wy, ww, wh);
  sunGlow(ctx, wx + 120, wy + 130, 40, 0.9);
  cloudRow(ctx, t, 4, wy + 80, wy + 300, 8, 0.5, 0.85, '#ffffff', 'rgba(150,190,230,0.35)', 31);
  // uçak (40 sn'de bir geçer)
  const px = ((t * 40) % 1600) - 300 + wx;
  if (px < wx + ww + 50) { ctx.fillStyle = '#ffffff'; ctx.fillRect(px, wy + 240, 46, 8); ctx.fillRect(px + 16, wy + 232, 10, 24); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px, wy + 244); ctx.lineTo(px - 160, wy + 244); ctx.stroke(); }
  const bcols = ['#7f8fae', '#94a4c2', '#6f7f9e', '#a8b6cf', '#8697b8'];
  for (let layer = 0; layer < 2; layer++) for (let i = 0; i < 9; i++) {
    const bw = 70 + hash(i + layer * 20) * 40, bx = wx - 20 + i * 78 + layer * 30, bh = (layer ? 260 : 400) + hash(i + 7 + layer * 9) * 200, by = wy + wh - bh;
    ctx.fillStyle = layer ? bcols[i % 5] : 'rgba(150,170,200,0.75)'; ctx.fillRect(bx, by, bw, bh);
    if (layer) { ctx.fillStyle = 'rgba(255,255,255,0.55)'; for (let k = 0; k < Math.floor(bh / 40); k++) for (let j = 0; j < 3; j++) if (hash(i * 31 + k * 7 + j) > 0.35) ctx.fillRect(bx + 10 + j * (bw - 20) / 3, by + 14 + k * 40, 12, 18); }
  }
  // camda kayan ışık parıltısı
  const gx = wx + ((t * 30) % (ww + 400)) - 200;
  const gg = ctx.createLinearGradient(gx, 0, gx + 120, 0); gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(0.5, 'rgba(255,255,255,0.18)'); gg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gg; ctx.fillRect(wx, wy, ww, wh);
  ctx.restore();
  ctx.lineWidth = 14; ctx.strokeStyle = '#3a3f4a'; ctx.strokeRect(wx, wy, ww, wh);
  ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.stroke();
  ctx.fillStyle = '#c9d2dc'; ctx.fillRect(wx - 20, wy + wh, ww + 40, 22);
  // kitaplık (sağ)
  ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.fillStyle = '#f2f2f0';
  roundRect(ctx, 760, 260, 300, 980, 8); ctx.fill(); ctx.stroke();
  const bookC = ['#5a50c4', '#e46a5e', '#2f6b5c', '#f2c66b', '#7fb0ff', '#b5583f', '#9fd3c7'];
  for (let sh = 0; sh < 5; sh++) {
    const sy = 260 + 40 + sh * 190;
    ctx.fillStyle = '#c9c4ba'; ctx.fillRect(770, sy + 150, 280, 12);
    let x = 780;
    for (let k = 0; x < 1030; k++) {
      const bw = 18 + hash(sh * 13 + k) * 16, bh = 90 + hash(sh * 7 + k) * 55;
      if (sh === 2 && k === 4) { ctx.fillStyle = '#4f9a5a'; ctx.beginPath(); ctx.arc(x + 30, sy + 110, 34, 0, TAU); ctx.fill(); ctx.fillStyle = '#e8e2d6'; ctx.fillRect(x + 10, sy + 110, 40, 40); x += 64; continue; }
      ctx.fillStyle = bookC[(sh * 3 + k) % bookC.length]; ctx.fillRect(x, sy + 150 - bh, bw, bh);
      ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2; ctx.strokeRect(x, sy + 150 - bh, bw, bh);
      x += bw + 3;
    }
  }
  // kanepe (karakter + kedi burada)
  ctx.lineWidth = 6; ctx.strokeStyle = INK;
  ctx.fillStyle = '#6f9a86'; roundRect(ctx, 120, 980, 720, 300, 40); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7fae98'; roundRect(ctx, 100, 1240, 760, 150, 30); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#5f8a76'; roundRect(ctx, 70, 1100, 110, 290, 36); ctx.fill(); ctx.stroke(); roundRect(ctx, 790, 1100, 110, 290, 36); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3a3f4a'; for (const x of [140, 800]) ctx.fillRect(x, 1390, 24, 50);
  ctx.fillStyle = '#f2c66b'; ctx.beginPath(); ctx.ellipse(230, 1190, 80, 60, -0.25, 0, TAU); ctx.fill(); ctx.stroke();
  // yan masa: dizüstü (kod satırları akar), kupa, dijital saat
  softShadow(ctx, 970, 1700, 110, 20, 0.3);
  ctx.fillStyle = '#ffffff'; roundRect(ctx, 880, 1360, 186, 26, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3a3f4a'; ctx.fillRect(896, 1386, 14, 300); ctx.fillRect(1036, 1386, 14, 300);
  ctx.save(); ctx.translate(962, 1360); ctx.scale(0.85, 0.85);
  ctx.fillStyle = '#c9ced8'; ctx.beginPath(); ctx.moveTo(-80, 0); ctx.lineTo(70, 0); ctx.lineTo(82, -10); ctx.lineTo(-68, -10); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2a2f3e'; ctx.beginPath(); ctx.moveTo(-68, -10); ctx.lineTo(-46, -120); ctx.lineTo(96, -120); ctx.lineTo(82, -10); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7fe0c0';
  for (let k = 0; k < 6; k++) { const w = 20 + hash(Math.floor(t * 1.5) + k) * 70; ctx.globalAlpha = 0.85; ctx.fillRect(-40 + k * 2, -106 + k * 15, w, 6); }
  ctx.globalAlpha = 1; ctx.restore();
  drawCoffeeCup(ctx, 1040, 1360, 0.5, t, 0.6);
  // duvar saati yerine masa önünde küçük dijital saat (gerçek saat)
  ctx.fillStyle = '#2a2f3e'; roundRect(ctx, 913, 1590, 120, 54, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7fe0c0'; ctx.font = '700 30px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(env.clockText || '', 973, 1618);
  // uzun bitki (sol)
  ctx.lineWidth = 5; ctx.strokeStyle = INK;
  ctx.fillStyle = '#f2f2f0'; roundRect(ctx, 20, 1560, 120, 140, 18); ctx.fill(); ctx.stroke();
  for (let k = 0; k < 8; k++) leaf(ctx, 80, 1560, 170 + (k % 3) * 30, 26, -Math.PI / 2 + (k - 3.5) * 0.22 + Math.sin(t * 0.7 + k) * 0.04, k % 2 ? '#3f8a4a' : '#5fae5c');
}

/* =========================================================================
   5) BULUT RÜYASI — pastel gökyüzü, katmanlı akan bulutlar, sıcak hava
      balonları, soluk gökkuşağı; karakter kabarık bir bulutun üstünde
   ========================================================================= */
function dream(ctx, t) {
  ctx.fillStyle = vgrad(ctx, TOP, BOT, [[0, '#b9a8f5'], [0.3, '#d8c0f5'], [0.55, '#ffc8e0'], [0.8, '#ffe0cc'], [1, '#fff0dc']]); ctx.fillRect(0, TOP, W, BOT - TOP);
  sunGlow(ctx, 820, 700, 54, 0.9, '#fff3e8');
  // soluk gökkuşağı
  ctx.save(); ctx.globalAlpha = 0.22 + 0.06 * Math.sin(t * 0.3); ctx.lineWidth = 26;
  ['#ff7f9f', '#ffb86b', '#fff08a', '#9fe0a0', '#8fc8ff', '#b89cff'].forEach((c, i) => { ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(540, 1500, 820 - i * 26, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); });
  ctx.restore();
  // parıldayan küçük yıldızlar
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 24; i++) { const k = Math.abs(Math.sin(t * (0.8 + hash(i)) + i * 3)); ctx.globalAlpha = 0.3 + 0.6 * k; sparkleAt(ctx, hash(i + 70) * W, 320 + hash(i + 80) * 700, 4 + k * 6); }
  ctx.globalAlpha = 1;
  // uzak bulut katmanları (paralaks)
  cloudRow(ctx, t, 5, 360, 760, 5, 0.8, 1.3, 'rgba(255,240,250,0.85)', 'rgba(200,170,230,0.3)', 41);
  // sıcak hava balonları
  const balloons = [[0.15, '#ff8fb0', '#ffd36b', 0.9], [0.62, '#8fc8ff', '#ffffff', 0.7], [0.85, '#b89cff', '#ffb86b', 0.55]];
  balloons.forEach(([u, c1, c2, s], i) => {
    const x = ((u * (W + 300) + t * (6 + i * 3)) % (W + 300)) - 150, y = 560 + i * 140 + Math.sin(t * 0.5 + i * 2) * 26;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth = 6 / s; ctx.strokeStyle = INK;
    ctx.fillStyle = c1; ctx.beginPath(); ctx.arc(0, 0, 70, Math.PI * 0.85, Math.PI * 2.15); ctx.quadraticCurveTo(40, 80, 12, 100); ctx.lineTo(-12, 100); ctx.quadraticCurveTo(-40, 80, -70 * Math.cos(Math.PI * 0.15), 70 * Math.sin(Math.PI * 0.15) * -1 + 36); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = c2; ctx.beginPath(); ctx.ellipse(0, 10, 24, 72, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-12, 100); ctx.lineTo(-14, 130); ctx.moveTo(12, 100); ctx.lineTo(14, 130); ctx.stroke();
    ctx.fillStyle = '#b5784a'; roundRect(ctx, -20, 128, 40, 30, 6); ctx.fill(); ctx.stroke();
    ctx.restore();
  });
  cloudRow(ctx, t, 4, 820, 1100, 9, 1.1, 1.6, '#ffffff', 'rgba(210,180,235,0.4)', 51);
  // alt bulut denizi (yavru kedi burada oynar)
  for (let i = 0; i < 9; i++) cloud(ctx, -60 + i * 150 + Math.sin(t * 0.3 + i) * 12, 1790 + (i % 2) * 30, 1.7, '#fff8fc', 'rgba(220,190,240,0.5)');
  ctx.fillStyle = '#fff8fc'; ctx.fillRect(0, 1830, W, BOT - 1830);
  // karakterin oturduğu büyük bulut (hafif nefes alır gibi kabarır)
  const b = 1 + Math.sin(t * 0.6) * 0.015;
  ctx.save(); ctx.translate(480, 1330); ctx.scale(b, b);
  const puffs = [[-330, 10, 90], [-220, -30, 110], [-90, -50, 120], [50, -50, 120], [190, -30, 115], [320, 10, 90], [-260, 60, 90], [0, 50, 120], [250, 60, 90]];
  ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.beginPath(); for (const [x, y, r] of puffs) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); } ctx.stroke();
  ctx.fillStyle = '#e6d6f5'; ctx.beginPath(); for (const [x, y, r] of puffs) { ctx.moveTo(x + r, y + 12); ctx.arc(x, y + 12, r, 0, TAU); } ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); for (const [x, y, r] of puffs) { ctx.moveTo(x + r - 6, y - 4); ctx.arc(x, y - 4, r - 6, 0, TAU); } ctx.fill();
  ctx.restore();
}
function dreamAmbient(ctx, t) {
  // önden süzülen ince bulut tülü
  ctx.save(); ctx.globalAlpha = 0.35;
  cloudRow(ctx, t, 3, 1450, 1600, 14, 1.2, 1.6, '#ffffff', 'rgba(255,255,255,0)', 61);
  ctx.restore();
}

/* ---------------- Dışa açılan arayüz ---------------- */
export const DAY_SCENES = ['kafe', 'okyanus', 'zen', 'calisma', 'bulut'];
const BACK = { kafe: cafe, okyanus: ocean, zen, calisma: focus, bulut: dream };
const AMBIENT = { kafe: cafeAmbient, zen: zenAmbient, bulut: dreamAmbient };

/** Sahne arka planı + oturma yüzeyi (karakterden önce çizilir). */
export function drawDayBack(ctx, scene, env) {
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  (BACK[scene] || cafe)(ctx, env.t, env);
  ctx.restore();
}
/** Karakterin önünde/üstünde süzülen ortam öğeleri (ışık, kelebek, tül). */
export function drawDayAmbient(ctx, scene, env) {
  const f = AMBIENT[scene]; if (!f) return;
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; f(ctx, env.t); ctx.restore();
}

/** Hediyeye sahneye özel tepki (hediyenin kendi animasyonuna ek). p: 0→1 ilerleme. */
export function drawDayGift(ctx, scene, t, p, pal = ['#ffb38a', '#ffd9a8', '#fff1d0']) {
  const a = clamp(p * 6) * clamp((1 - p) * 4);
  if (a <= 0.01) return;
  ctx.save(); ctx.globalAlpha = a; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = INK;
  if (scene === 'kafe') {
    // fincandan yükselen buhar kalpleri
    for (let i = 0; i < 7; i++) {
      const q = clamp(p * 1.4 - i * 0.08), y = 1000 - q * 620, x = 470 + Math.sin(q * 6 + i) * 60 + (i - 3) * 30;
      if (q <= 0 || q >= 1) continue;
      ctx.globalAlpha = a * (1 - q); ctx.fillStyle = i % 2 ? pal[0] : '#fff4e6';
      heartPath(ctx, x, y, 18 + q * 22); ctx.fill(); ctx.stroke();
    }
  } else if (scene === 'okyanus') {
    // iki yunus ufukta zıplar
    for (let k = 0; k < 2; k++) {
      const q = clamp((p - 0.1 - k * 0.18) / 0.45); if (q <= 0 || q >= 1) continue;
      // karakterin sağında, ufka yakın küçük yunuslar (yüzün önüne geçmez)
      const x0 = 620 + k * 60, x1 = 840 + k * 70, base = SEA_Y + 70 + k * 30;
      const x = lerp(x0, x1, q), y = base - Math.sin(q * Math.PI) * 130, ang = Math.cos(q * Math.PI) * -0.9;
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(0.7, 0.7); ctx.fillStyle = '#5f8fb8';
      ctx.beginPath(); ctx.ellipse(0, 0, 70, 24, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-10, -20); ctx.lineTo(10, -46); ctx.lineTo(20, -18); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-66, 0); ctx.lineTo(-96, -18); ctx.lineTo(-92, 18); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#dceaf5'; ctx.beginPath(); ctx.ellipse(10, 10, 46, 9, 0, 0, Math.PI); ctx.fill();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(42, -4, 4, 0, TAU); ctx.fill();
      ctx.restore();
      for (const [sx, sq] of [[x0, q], [x1, 1 - q]]) {
        if (sq > 0.25) continue; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(sx, base + 8, 20 + sq * 140, 5 + sq * 26, 0, 0, TAU); ctx.stroke(); ctx.strokeStyle = INK;
      }
    }
  } else if (scene === 'zen') {
    // havuzda nilüferler açar + kelebek sürüsü yükselir
    for (const [x, y, d] of [[170, 1650, 0], [300, 1690, 0.08], [380, 1630, 0.16]]) {
      const o = smooth(clamp((p - d) * 5));
      for (let k = 0; k < 8; k++) { ctx.save(); ctx.translate(x, y); ctx.rotate((k / 8) * TAU); ctx.fillStyle = k % 2 ? '#ffd0e0' : '#ffb0c8'; ctx.beginPath(); ctx.ellipse(0, -16 * o, 9 * o + 1, 22 * o + 1, 0, 0, TAU); ctx.fill(); ctx.restore(); }
      ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.arc(x, y, 8 * o, 0, TAU); ctx.fill();
    }
    for (let i = 0; i < 10; i++) {
      const q = clamp(p * 1.3 - i * 0.03), ang = (i / 10) * TAU + q * 2;
      butterfly(ctx, 470 + Math.cos(ang) * q * 420, 1100 + Math.sin(ang) * q * 300 - q * 300, 0.9, t + i, pal[i % 2], pal[2]);
    }
  } else if (scene === 'calisma') {
    // kâğıt uçaklar odada süzülür + fikir ampulü
    for (let i = 0; i < 4; i++) {
      const q = clamp((p - i * 0.12) / 0.6); if (q <= 0 || q >= 1) continue;
      const x = lerp(-80, W + 80, q), y = 900 + i * 120 + Math.sin(q * TAU + i) * 60;
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.cos(q * TAU + i) * 0.3); ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.moveTo(40, 0); ctx.lineTo(-30, -22); ctx.lineTo(-14, 0); ctx.lineTo(-30, 18); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      ctx.setLineDash([10, 12]); ctx.strokeStyle = 'rgba(90,110,140,0.5)'; ctx.lineWidth = 3;
      ctx.beginPath(); for (let k = 0; k <= 10; k++) { const qq = q - k * 0.02; if (qq < 0) break; const xx = lerp(-80, W + 80, qq), yy = 900 + i * 120 + Math.sin(qq * TAU + i) * 60; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke();
      ctx.setLineDash([]); ctx.strokeStyle = INK; ctx.lineWidth = 5;
    }
    const g = ctx.createRadialGradient(470, 640, 10, 470, 640, 160); g.addColorStop(0, 'rgba(255,240,150,0.8)'); g.addColorStop(1, 'rgba(255,240,150,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(470, 640, 160, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffe680'; ctx.beginPath(); ctx.arc(470, 630, 34, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#b8bcc8'; ctx.fillRect(456, 662, 28, 20); ctx.strokeRect(456, 662, 28, 20);
  } else {
    // bulut: belirgin gökkuşağı + yükselen balon
    ctx.lineWidth = 34;
    ['#ff7f9f', '#ffb86b', '#fff08a', '#9fe0a0', '#8fc8ff', '#b89cff'].forEach((c, i) => {
      ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(540, 1350, 640 - i * 34, Math.PI, Math.PI + Math.PI * smooth(clamp(p * 2.5))); ctx.stroke();
    });
    const by = 1500 - p * 1100;
    ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.fillStyle = pal[0];
    ctx.beginPath(); ctx.arc(800, by, 56, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(800, by + 56); ctx.quadraticCurveTo(790, by + 100, 806, by + 150); ctx.stroke();
    heartPath(ctx, 800, by - 4, 18); ctx.fillStyle = '#ffffff'; ctx.fill();
  }
  ctx.restore();
}

const POP_ICON = { kafe: '☕', okyanus: '🐚', zen: '🦋', calisma: '✏️', bulut: '☁️' };
/** Yorum etkileşimine küçük sahne tepkisi: karakterin çevresinde parıltı + simge yükselir. */
export function drawDayPop(ctx, scene, t, p, x = 470, y = 880) {
  const a = clamp(p * 8) * clamp((1 - p) * 3);
  if (a <= 0.01) return;
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(255,245,200,0.95)';
  for (let i = 0; i < 10; i++) { const ang = (i / 10) * TAU + t, r = 90 + p * 140; sparkleAt(ctx, x + Math.cos(ang) * r, y + Math.sin(ang) * r * 0.7, 8 + 6 * Math.sin(t * 6 + i)); }
  ctx.font = '64px "Apple Color Emoji", "Segoe UI Emoji", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(POP_ICON[scene] || '✨', x + 170, y - 60 - p * 160);
  ctx.restore();
}
