// Zamana bağlı (durumsuz, deterministik) efektler: aynı t → aynı kare. Bu sayede canlı
// sahne ve Node video render'ı birebir aynı animasyonu üretir.
import { W, H, TAU, hash, noise1, clamp, smooth, rgb, roundRect } from '../engine/util.js';

const INK = '#141225';

/* ---------- Ortam efektleri (yoğunluk 0..1) ---------- */

/** Fazla düşünme çizgileri: başın etrafında dönen karmaşık döngüler. */
export function scribble(ctx, t, a, cx, cy, speed = 1) {
  ctx.save(); ctx.globalAlpha *= a;
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineCap = 'round';
  const n = 9 + Math.round(a * 6);
  const tt = t * speed;
  for (let i = 0; i < n; i++) {
    const rx = 30 + noise1(tt * 0.9 + i * 3.1) * 70, ry = 24 + noise1(tt * 1.1 + i * 5.7) * 60;
    const ox = (noise1(tt * 0.7 + i) - 0.5) * 70, oy = (noise1(tt * 0.8 + i + 40) - 0.5) * 60;
    const rot = tt * (0.6 + hash(i) * 1.5) * (i % 2 ? 1 : -1) + i;
    ctx.beginPath(); ctx.ellipse(cx + ox, cy + oy, rx, ry, rot, 0, TAU * (0.7 + hash(i + 3) * 0.3)); ctx.stroke();
  }
  ctx.restore();
}

export function stars(ctx, t, a) {
  ctx.save(); ctx.globalAlpha *= a;
  for (let i = 0; i < 70; i++) {
    const x = hash(i * 1.7) * W, y = hash(i * 3.3) * H * 0.75;
    const tw = 0.3 + 0.7 * Math.abs(Math.sin(t * (0.5 + hash(i) * 1.5) + i));
    const s = 2 + hash(i * 9) * 5;
    ctx.fillStyle = `rgba(255,248,220,${tw})`;
    sparkle(ctx, x, y, s * (0.7 + tw * 0.5));
  }
  ctx.restore();
}

export function sparkle(ctx, x, y, s) {
  ctx.beginPath(); ctx.moveTo(x, y - s * 2); ctx.quadraticCurveTo(x, y, x + s * 2, y); ctx.quadraticCurveTo(x, y, x, y + s * 2);
  ctx.quadraticCurveTo(x, y, x - s * 2, y); ctx.quadraticCurveTo(x, y, x, y - s * 2); ctx.fill();
}

export function clouds(ctx, t, a, tint = [255, 230, 250]) {
  ctx.save(); ctx.globalAlpha *= a;
  for (let i = 0; i < 6; i++) {
    const y = 180 + hash(i * 4.1) * 1100;
    const sp = 12 + hash(i) * 20;
    const x = ((hash(i * 2.3) * (W + 600) + t * sp) % (W + 600)) - 300;
    const s = 0.7 + hash(i * 8) * 0.9;
    ctx.fillStyle = rgb(tint, 0.55);
    ctx.beginPath();
    ctx.arc(x, y, 60 * s, 0, TAU); ctx.arc(x + 70 * s, y - 25 * s, 75 * s, 0, TAU);
    ctx.moveTo(x + 150 * s + 58 * s, y); ctx.arc(x + 150 * s, y, 58 * s, 0, TAU);
    ctx.rect(x, y, 150 * s, 52 * s); ctx.fill('nonzero');
  }
  ctx.restore();
}

export function fireflies(ctx, t, a, color = [255, 236, 150]) {
  ctx.save(); ctx.globalAlpha *= a;
  for (let i = 0; i < 22; i++) {
    const x = (hash(i) * W + Math.sin(t * 0.3 + i) * 80 + W) % W;
    const y = 300 + hash(i * 2.2) * 1200 + Math.cos(t * 0.4 + i * 1.3) * 60;
    const p = 0.4 + 0.6 * Math.abs(Math.sin(t * (0.8 + hash(i * 5)) + i));
    const g = ctx.createRadialGradient(x, y, 1, x, y, 26);
    g.addColorStop(0, rgb(color, 0.9 * p)); g.addColorStop(1, rgb(color, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 26, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

export function petals(ctx, t, a, color = [255, 150, 180], wilt = false) {
  ctx.save(); ctx.globalAlpha *= a;
  for (let i = 0; i < 26; i++) {
    const sp = 60 + hash(i * 3) * 80;
    const y = ((hash(i * 7.1) * (H + 200) + t * sp) % (H + 200)) - 100;
    const x = (hash(i) * W + Math.sin(t * 1.2 + i) * 60 + t * (wilt ? 5 : 20)) % W;
    const rot = t * (1 + hash(i)) + i;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = rgb(wilt ? [170, 120, 140] : color, 0.9);
    ctx.beginPath(); ctx.ellipse(0, 0, 14, 8, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

export function heart(ctx, x, y, s, color = '#ff6fa8') {
  ctx.fillStyle = color; ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, y + s * 0.9);
  ctx.bezierCurveTo(x - s * 1.4, y, x - s * 0.8, y - s * 1.1, x, y - s * 0.4);
  ctx.bezierCurveTo(x + s * 0.8, y - s * 1.1, x + s * 1.4, y, x, y + s * 0.9);
  ctx.fill(); ctx.stroke();
}

export function hearts(ctx, t, a, cx = W / 2, cy = 1100) {
  ctx.save(); ctx.globalAlpha *= a;
  for (let i = 0; i < 10; i++) {
    const ph = (t * 0.25 + hash(i)) % 1;
    const x = cx + (hash(i * 3) - 0.5) * 500 + Math.sin(t + i) * 20;
    const y = cy - ph * 700;
    ctx.globalAlpha = a * Math.sin(ph * Math.PI);
    heart(ctx, x, y, 16 + hash(i * 5) * 14);
  }
  ctx.restore();
}

export function leaves(ctx, t, a) { petals(ctx, t * 0.8, a, [214, 150, 70]); }

export function birds(ctx, t, a) {
  ctx.save(); ctx.globalAlpha *= a;
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const x = ((hash(i) * (W + 300) + t * (50 + hash(i * 2) * 40)) % (W + 300)) - 150;
    const y = 200 + hash(i * 5) * 500 + Math.sin(t + i) * 20;
    const f = Math.sin(t * 6 + i) * 10;
    ctx.beginPath(); ctx.moveTo(x - 20, y - f); ctx.quadraticCurveTo(x - 10, y - 8, x, y); ctx.quadraticCurveTo(x + 10, y - 8, x + 20, y - f); ctx.stroke();
  }
  ctx.restore();
}

/** Nefes halkası: 4 sn al – 6 sn ver ritminde büyüyüp küçülen halka. */
export function breathRing(ctx, t, a, cx, cy) {
  const cyc = t % 10;
  const k = cyc < 4 ? smooth(cyc / 4) : 1 - smooth((cyc - 4) / 6);
  ctx.save(); ctx.globalAlpha *= a;
  ctx.strokeStyle = 'rgba(200,240,255,0.7)'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(cx, cy, 170 + k * 90, 0, TAU); ctx.stroke();
  ctx.strokeStyle = 'rgba(200,240,255,0.25)'; ctx.lineWidth = 22;
  ctx.beginPath(); ctx.arc(cx, cy, 170 + k * 90, 0, TAU); ctx.stroke();
  ctx.fillStyle = 'rgba(230,248,255,0.85)'; ctx.font = '600 34px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(cyc < 4 ? 'nefes al' : 'nefes ver', cx, cy - 290);
  ctx.restore();
}

export function doodles(ctx, t, a) {
  ctx.save(); ctx.globalAlpha *= a; ctx.lineWidth = 6; ctx.lineCap = 'round';
  const cols = ['#ffcf6b', '#7fe0c4', '#ff8fb8', '#9fb6ff', '#c79bff'];
  for (let i = 0; i < 12; i++) {
    const x = 120 + hash(i * 2.1) * (W - 240) + Math.sin(t * 0.5 + i) * 30;
    const y = 250 + hash(i * 4.4) * 900 + Math.cos(t * 0.6 + i) * 30;
    ctx.strokeStyle = cols[i % cols.length];
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.3 * (i % 2 ? 1 : -1));
    const k = i % 4;
    ctx.beginPath();
    if (k === 0) ctx.arc(0, 0, 26, 0, TAU);
    else if (k === 1) { ctx.moveTo(-24, 20); ctx.lineTo(0, -24); ctx.lineTo(24, 20); ctx.closePath(); }
    else if (k === 2) { for (let j = 0; j < 5; j++) ctx.lineTo(-30 + j * 15, j % 2 ? -14 : 14); }
    else { ctx.moveTo(-20, 0); ctx.lineTo(20, 0); ctx.moveTo(0, -20); ctx.lineTo(0, 20); }
    ctx.stroke(); ctx.restore();
  }
  ctx.restore();
}

export function notes(ctx, t, a, cx, cy) {
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = '#e8e2ff'; ctx.font = 'bold 44px "Segoe UI Symbol", "Trebuchet MS", sans-serif';
  for (let i = 0; i < 5; i++) {
    const ph = (t * 0.3 + i / 5) % 1;
    ctx.globalAlpha = a * Math.sin(ph * Math.PI);
    ctx.fillText(i % 2 ? '♪' : '♫', cx + Math.sin(ph * 6 + i) * 60 + (i - 2) * 30, cy - ph * 260);
  }
  ctx.restore();
}

export function battery(ctx, t, a, cx, cy) {
  ctx.save(); ctx.globalAlpha *= a * (0.6 + 0.4 * Math.sin(t * 3));
  ctx.strokeStyle = '#ffd7d7'; ctx.lineWidth = 6; roundRect(ctx, cx - 50, cy - 26, 92, 52, 8); ctx.stroke();
  ctx.fillStyle = '#ffd7d7'; ctx.fillRect(cx + 44, cy - 10, 10, 20);
  ctx.fillStyle = '#ff6b6b'; ctx.fillRect(cx - 42, cy - 18, 16, 36);
  ctx.restore();
}

/** Rüya dünyası: odanın üstüne binen yıldızlı evren. */
export function dreamWorld(ctx, t, a) {
  if (a <= 0.01) return;
  ctx.save(); ctx.globalAlpha *= a;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#120a3a'); g.addColorStop(0.5, '#3a1f6e'); g.addColorStop(1, '#7a4a9a');
  ctx.fillStyle = g; ctx.globalAlpha = a * 0.88; ctx.fillRect(0, -700, W, H + 1300);
  ctx.globalAlpha = a;
  // gezegen
  ctx.fillStyle = '#f0b6d8'; ctx.beginPath(); ctx.arc(820, 380, 90, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(255,230,250,0.8)'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.ellipse(820, 380, 150, 34, -0.3, 0, TAU); ctx.stroke();
  ctx.fillStyle = '#fff1c4'; ctx.beginPath(); ctx.arc(220, 300, 46, 0, TAU); ctx.fill();
  ctx.fillStyle = '#2a1859'; ctx.beginPath(); ctx.arc(240, 290, 40, 0, TAU); ctx.fill();
  stars(ctx, t, 1);
  clouds(ctx, t, 0.9);
  // kayan yıldız
  const ph = (t * 0.2) % 1;
  if (ph < 0.25) {
    const k = ph / 0.25, x = 100 + k * 800, y = 150 + k * 300;
    ctx.strokeStyle = `rgba(255,255,240,${1 - k})`; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 120, y - 45); ctx.stroke();
  }
  ctx.restore();
}

/* ---------- Hediye/etkileşim geçici efektleri (p: 0..1 ilerleme) ---------- */

export function giftFlowers(ctx, t, p, pal) {
  const fade = p > 0.85 ? 1 - (p - 0.85) / 0.15 : 1;
  ctx.save(); ctx.globalAlpha *= fade;
  const spots = [[140, 870], [230, 870], [330, 870], [470, 1240], [900, 1080], [60, 1240], [1000, 1240]];
  spots.forEach(([x, y], i) => {
    const g = clamp(p * 3 - i * 0.12);
    const h = 90 * smooth(g);
    ctx.strokeStyle = '#3f7a4a'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 14, y - h / 2, x, y - h); ctx.stroke();
    const b = smooth(clamp(g * 1.4 - 0.4));
    if (b > 0) {
      ctx.fillStyle = pal ? pal[i % 2] : (i % 2 ? '#ff6f91' : '#e8436b');
      for (let k = 0; k < 5; k++) {
        const ang = (k / 5) * TAU + t * 0.2;
        ctx.beginPath(); ctx.ellipse(x + Math.cos(ang) * 12 * b, y - h + Math.sin(ang) * 12 * b, 14 * b, 9 * b, ang, 0, TAU); ctx.fill();
      }
      ctx.fillStyle = '#ffd36b'; ctx.beginPath(); ctx.arc(x, y - h, 7 * b, 0, TAU); ctx.fill();
    }
  });
  petals(ctx, t, 0.6 * smooth(p * 2));
  ctx.restore();
}

export function giftButterflies(ctx, t, p, pal) {
  const fade = Math.sin(clamp(p) * Math.PI);
  ctx.save(); ctx.globalAlpha *= fade;
  const cols = pal ? [pal[0], pal[1], pal[2], pal[0]] : ['#9fd8ff', '#ffc4e6', '#ffe08a', '#b9a4ff'];
  for (let i = 0; i < 9; i++) {
    const x = (hash(i) * W + t * 60 * (i % 2 ? 1 : -1) + W * 2) % W;
    const y = 300 + hash(i * 3) * 1000 + Math.sin(t * 1.5 + i) * 70;
    const f = Math.abs(Math.sin(t * 10 + i));
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = cols[i % 4]; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    for (const s of [-1, 1]) {
      ctx.save(); ctx.scale(s * (0.3 + f * 0.7), 1);
      ctx.beginPath(); ctx.ellipse(16, -10, 18, 13, -0.4, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(12, 10, 12, 9, 0.4, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = INK; ctx.fillRect(-2, -14, 4, 28); ctx.restore();
  }
  ctx.restore();
}

export function giftStarShower(ctx, t, p, pal) {
  ctx.save(); ctx.globalAlpha *= Math.sin(clamp(p) * Math.PI);
  for (let i = 0; i < 40; i++) {
    const ph = (p * 2.2 + hash(i)) % 1;
    const x = hash(i * 2.9) * W * 1.2 - ph * 260;
    const y = ph * H * 0.9;
    ctx.strokeStyle = 'rgba(255,240,190,0.55)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 70, y - 70); ctx.stroke();
    ctx.fillStyle = pal ? pal[i % 3] : '#fff3c2'; sparkle(ctx, x, y, 7);
  }
  ctx.restore();
}

export function giftMoonbeam(ctx, t, p, pal) {
  const a = Math.sin(clamp(p) * Math.PI);
  ctx.save(); ctx.globalAlpha *= a;
  const g = ctx.createLinearGradient(470, 330, 600, 1500);
  g.addColorStop(0, 'rgba(255,246,210,0.55)'); g.addColorStop(1, 'rgba(255,246,210,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(420, 320); ctx.lineTo(560, 300); ctx.lineTo(900, 1650); ctx.lineTo(300, 1650); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 18; i++) {
    const y = 400 + ((hash(i) * 1200 + t * 30) % 1200), x = 380 + hash(i * 3) * 380 + (y - 400) * 0.15;
    ctx.fillStyle = pal ? pal[2] : 'rgba(255,250,220,0.8)'; ctx.fillRect(x, y, 3, 3);
  }
  ctx.restore();
}

export function giftGalaxy(ctx, t, p, pal) {
  const a = Math.sin(clamp(p) * Math.PI);
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(W / 2, 640); ctx.rotate(t * 0.4);
  for (let arm = 0; arm < 3; arm++) {
    for (let i = 0; i < 60; i++) {
      const r = i * 7, ang = i * 0.12 + (arm * TAU) / 3;
      if (pal) { ctx.fillStyle = pal[(i + arm) % 3]; ctx.globalAlpha = a * (0.9 - i / 70); } else ctx.fillStyle = `hsla(${260 + i * 1.5},90%,${70 + hash(i) * 20}%,${0.9 - i / 70})`;
      ctx.beginPath(); ctx.arc(Math.cos(ang) * r, Math.sin(ang) * r * 0.6, 4 + hash(i + arm) * 4, 0, TAU); ctx.fill();
    }
  }
  ctx.restore();
}

export function giftHearts(ctx, t, p, cx, cy, pal) {
  ctx.save(); ctx.globalAlpha *= p > 0.8 ? (1 - p) / 0.2 : 1;
  for (let i = 0; i < 14; i++) {
    const ph = clamp(p * 1.6 - hash(i) * 0.5);
    if (ph <= 0) continue;
    const x = cx + (hash(i * 3) - 0.5) * 360, y = cy - ph * 500;
    heart(ctx, x, y, 14 + hash(i * 7) * 16, pal ? pal[i % 2] : undefined);
  }
  ctx.restore();
}

export function giftCoffeeSwirl(ctx, t, p, cx, cy) {
  ctx.save(); ctx.globalAlpha *= Math.sin(clamp(p) * Math.PI);
  ctx.strokeStyle = 'rgba(255,240,220,0.7)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    ctx.beginPath();
    for (let i = 0; i < 30; i++) {
      const yy = cy - i * 12 - p * 60, xx = cx + Math.sin(i * 0.4 + t * 3 + k * 2) * (20 + i);
      i ? ctx.lineTo(xx + (k - 1) * 30, yy) : ctx.moveTo(xx + (k - 1) * 30, yy);
    }
    ctx.stroke();
  }
  ctx.restore();
}

/** Beğeni kalpleri: sağ alttan yukarı süzülür (TikTok beğeni alanına yakın). */
export function likeHearts(ctx, t, p) {
  ctx.save();
  const cols = ['#ff6fa8', '#ff9ac6', '#ffd1e6', '#c79bff'];
  for (let i = 0; i < 9; i++) {
    const ph = clamp(p * 1.4 - i * 0.05);
    if (ph <= 0 || ph >= 1) continue;
    ctx.globalAlpha = Math.sin(ph * Math.PI);
    const x = 930 + Math.sin(ph * 7 + i) * 40 - ph * 60, y = 1560 - ph * 600;
    heart(ctx, x, y, 10 + hash(i) * 8, cols[i % 4]);
  }
  ctx.restore();
}
/** Takip: pencere çevresinde altın parıltılar. */
export function followSparkle(ctx, t, p) {
  ctx.save(); ctx.globalAlpha *= Math.sin(clamp(p) * Math.PI);
  ctx.fillStyle = '#f3dfa0';
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU + t * 0.8, r = 300 + Math.sin(t * 3 + i) * 30;
    sparkle(ctx, 350 + Math.cos(a) * r, 660 + Math.sin(a) * r * 1.2, 5 + 3 * Math.abs(Math.sin(t * 4 + i)));
  }
  ctx.restore();
}

/* ---------- 21–30 modlarının efektleri ---------- */

/** Konfeti: yavaş düşen renkli kâğıtlar (Coşku). */
export function confetti(ctx, t, a) {
  ctx.save(); ctx.globalAlpha *= a;
  const cols = ['#ff8fb8', '#ffd36e', '#8fd3ff', '#b49bff', '#9be8b0'];
  for (let i = 0; i < 46; i++) {
    const sp = 60 + hash(i) * 70;
    const x = (hash(i * 1.7) * W + Math.sin(t * 1.3 + i) * 40) % W;
    const y = ((hash(i * 2.3) * 1500 + t * sp) % 1500) + 150;
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * (1 + hash(i * 3)) + i);
    ctx.scale(1, Math.abs(Math.cos(t * 2 + i)) + 0.2);
    ctx.fillStyle = cols[i % 5]; ctx.fillRect(-7, -4, 14, 8);
    ctx.restore();
  }
  ctx.restore();
}

/** Şükran ışığı: göğüsten yükselen sıcak ışık zerreleri ve yumuşak hale. */
export function glow(ctx, t, a, cx, cy) {
  ctx.save(); ctx.globalAlpha *= a;
  const r = 230 + Math.sin(t * 1.2) * 20;
  const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, r);
  g.addColorStop(0, 'rgba(255,220,150,0.35)'); g.addColorStop(1, 'rgba(255,220,150,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill();
  for (let i = 0; i < 18; i++) {
    const ph = (t * 0.18 + hash(i)) % 1;
    const x = cx + Math.sin(ph * 6 + i * 2) * (40 + ph * 120), y = cy - ph * 520;
    ctx.globalAlpha = a * Math.sin(ph * Math.PI) * 0.9;
    ctx.fillStyle = '#ffe2a0'; ctx.beginPath(); ctx.arc(x, y, 4 + hash(i * 2) * 5, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

/** Kayan yıldızlar: pencere bölgesinde birkaç saniyede bir (Merak). */
export function shootingStars(ctx, t, a) {
  ctx.save(); ctx.globalAlpha *= a;
  ctx.beginPath(); ctx.rect(90, 230, 520, 640); ctx.clip();
  for (let k = 0; k < 2; k++) {
    const per = 4.5 + k * 2.2, ph = ((t + k * 1.9) % per) / 1.2;
    if (ph > 1) continue;
    const n = Math.floor((t + k * 1.9) / per);
    const sx = 200 + hash(n * 3 + k) * 380, sy = 260 + hash(n * 5 + k) * 160;
    const x = sx - ph * 300, y = sy + ph * 150;
    const gr = ctx.createLinearGradient(x, y, x + 120, y - 60);
    gr.addColorStop(0, `rgba(255,250,230,${1 - ph})`); gr.addColorStop(1, 'rgba(255,250,230,0)');
    ctx.strokeStyle = gr; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 120, y - 60); ctx.stroke();
  }
  ctx.restore();
}

/** Pencereden giren güneş huzmesi (Uyanış, Cesaret). */
export function sunbeam(ctx, t, a) {
  ctx.save(); ctx.globalAlpha *= a * (0.85 + 0.15 * Math.sin(t * 0.5));
  const g = ctx.createLinearGradient(350, 300, 750, 1500);
  g.addColorStop(0, 'rgba(255,214,150,0.45)'); g.addColorStop(1, 'rgba(255,214,150,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(110, 260); ctx.lineTo(600, 250); ctx.lineTo(1080, 1500); ctx.lineTo(380, 1600); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,240,200,0.8)';
  for (let i = 0; i < 24; i++) { // havada süzülen toz zerreleri
    const x = 300 + hash(i) * 500 + Math.sin(t * 0.4 + i) * 30, y = 500 + ((hash(i * 2) * 900 + t * 8) % 900);
    ctx.fillRect(x, y, 3, 3);
  }
  ctx.restore();
}

/** Ders kitabı yığını + açık kitap (Sınav Gecesi). */
export function books(ctx, t, a) {
  ctx.save(); ctx.globalAlpha *= a; ctx.lineWidth = 4; ctx.strokeStyle = INK;
  const cols = ['#7d5ba6', '#3f7d74', '#b0563f', '#c49a3c'];
  for (let i = 0; i < 4; i++) {
    const w = 170 - i * 12, x = 120 + i * 5, y = 1440 - i * 30;
    ctx.fillStyle = cols[i]; roundRect(ctx, x, y, w, 28, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fillRect(x + w - 26, y + 6, 18, 16);
  }
  // yapışkan notlar
  ctx.fillStyle = '#ffe27a'; ctx.save(); ctx.translate(225, 1335); ctx.rotate(Math.sin(t) * 0.05 - 0.15); ctx.fillRect(-22, -22, 44, 44); ctx.restore();
  ctx.restore();
}

/** Plak çalar + duvarda eski fotoğraflar (Nostalji). */
export function vinyl(ctx, t, a) {
  ctx.save(); ctx.globalAlpha *= a; ctx.lineWidth = 4; ctx.strokeStyle = INK;
  // fotoğraflar (duvar, pencerenin sağı)
  for (let i = 0; i < 3; i++) {
    const x = 690 + i * 120, y = 420 + (i % 2) * 90, r = (hash(i) - 0.5) * 0.3 + Math.sin(t * 0.6 + i) * 0.02;
    ctx.save(); ctx.translate(x, y); ctx.rotate(r);
    ctx.fillStyle = '#f2e6cc'; ctx.fillRect(-46, -54, 92, 108); ctx.strokeRect(-46, -54, 92, 108);
    ctx.fillStyle = ['#b08a5a', '#8a7a9a', '#9aa07a'][i]; ctx.fillRect(-36, -44, 72, 70);
    ctx.fillStyle = 'rgba(255,240,210,0.6)'; ctx.beginPath(); ctx.arc(-8, -16, 14, 0, TAU); ctx.fill();
    ctx.restore();
  }
  // plak çalar (zeminde)
  ctx.fillStyle = '#6b4a35'; roundRect(ctx, 760, 1690, 220, 70, 10); ctx.fill(); ctx.stroke();
  ctx.save(); ctx.translate(860, 1690); ctx.scale(1, 0.35);
  ctx.fillStyle = '#1b1a24'; ctx.beginPath(); ctx.arc(0, 0, 86, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 2;
  for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.arc(0, 0, 20 + k * 15, t * 2 + k, t * 2 + k + 1.2); ctx.stroke(); }
  ctx.fillStyle = '#d9a35a'; ctx.beginPath(); ctx.arc(0, 0, 22, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.restore();
}

/** Uzaktaki sokak lambalarının sıcak ışıkları (Gece Yürüyüşü), pencere bölgesinde. */
export function streetLights(ctx, t, a) {
  ctx.save(); ctx.globalAlpha *= a;
  ctx.beginPath(); ctx.rect(90, 230, 520, 640); ctx.clip();
  for (let i = 0; i < 14; i++) {
    const x = 110 + hash(i * 1.9) * 480, y = 600 + hash(i * 3.1) * 120, r = 5 + hash(i) * 8;
    const fl = 0.55 + 0.45 * Math.sin(t * (0.6 + hash(i * 5)) + i);
    const g = ctx.createRadialGradient(x, y, 1, x, y, r * 2.4);
    g.addColorStop(0, `rgba(255,205,130,${0.7 * fl})`); g.addColorStop(1, 'rgba(255,205,130,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
