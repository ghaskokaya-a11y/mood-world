// İstanbul gecesi yatak odası — her nesne ayrı çizim katmanı fonksiyonudur.
import { W, H, TAU, hash, noise1, rgb, mixRgb, lerp, clamp, roundRect } from '../engine/util.js';

const INK = '#141225';
export const LAYOUT = {
  win: { x: 90, y: 230, w: 520, h: 640 },
  floorY: 1240,
  stand: { x: 790, y: 1080, w: 260, h: 260 },
  bed: { x: -20, y: 1250, w: 860, h: 470 },
  pillow: { x: 50, y: 1215, w: 330, h: 150 },
};

/* ---------- 1. Duvar + zemin ---------- */
export function drawWall(ctx, env) {
  const g = ctx.createLinearGradient(0, 0, 0, LAYOUT.floorY);
  g.addColorStop(0, rgb(env.wallTop));
  g.addColorStop(1, rgb(env.wallBot));
  ctx.fillStyle = g;
  ctx.fillRect(0, -700, W, LAYOUT.floorY + 700);
  const f = ctx.createLinearGradient(0, LAYOUT.floorY, 0, H);
  f.addColorStop(0, rgb(env.floor));
  f.addColorStop(1, rgb(mixRgb(env.floor, [0, 0, 0], 0.45)));
  ctx.fillStyle = f;
  ctx.fillRect(0, LAYOUT.floorY, W, H - LAYOUT.floorY + 600);
  // süpürgelik
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(0, LAYOUT.floorY); ctx.lineTo(W, LAYOUT.floorY); ctx.stroke();
}

/* ---------- 2. Pencere dışı: gökyüzü, Boğaz, köprü, siluet, ışıklar ---------- */
function skyColors(dawn) {
  const nightTop = [10, 16, 44], nightBot = [36, 44, 96];
  const dawnTop = [92, 120, 196], dawnBot = [250, 180, 140];
  return [mixRgb(nightTop, dawnTop, dawn), mixRgb(nightBot, dawnBot, dawn)];
}

export function drawOutside(ctx, env) {
  const { x, y, w, h } = LAYOUT.win;
  const t = env.t;
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const [top, bot] = skyColors(env.dawn);
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, rgb(top)); g.addColorStop(0.62, rgb(bot)); g.addColorStop(1, rgb(mixRgb(bot, [10, 10, 30], 0.6)));
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);

  // yıldızlar (gece)
  const starA = (1 - env.dawn) * (1 - env.rain * 0.7);
  if (starA > 0.02) {
    for (let i = 0; i < 40; i++) {
      const sx = x + hash(i) * w, sy = y + hash(i + 50) * h * 0.45;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * (0.6 + hash(i + 9)) + i));
      ctx.fillStyle = `rgba(255,250,230,${starA * tw * 0.8})`;
      ctx.fillRect(sx, sy, 3, 3);
    }
  }
  // ay
  const moonA = clamp(0.35 + env.moon * 0.65) * (1 - env.dawn * 0.7);
  const mx = x + w * 0.72, my = y + h * 0.18;
  const mg = ctx.createRadialGradient(mx, my, 10, mx, my, 70 + env.moon * 120);
  mg.addColorStop(0, `rgba(255,244,200,${0.55 * moonA})`); mg.addColorStop(1, 'rgba(255,244,200,0)');
  ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, 70 + env.moon * 120, 0, TAU); ctx.fill();
  ctx.fillStyle = `rgba(255,246,214,${moonA})`;
  ctx.beginPath(); ctx.arc(mx, my, 34, 0, TAU); ctx.fill();
  ctx.fillStyle = rgb(top, moonA * 0.95);
  ctx.beginPath(); ctx.arc(mx + 14, my - 8, 30, 0, TAU); ctx.fill();

  // güneş (şafak)
  if (env.dawn > 0.05) {
    const sy = y + h * 0.62 - env.dawn * 90;
    const sg = ctx.createRadialGradient(x + w * 0.3, sy, 5, x + w * 0.3, sy, 200);
    sg.addColorStop(0, `rgba(255,214,150,${env.dawn})`); sg.addColorStop(1, 'rgba(255,200,140,0)');
    ctx.fillStyle = sg; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = `rgba(255,226,170,${env.dawn})`;
    ctx.beginPath(); ctx.arc(x + w * 0.3, sy, 38, 0, TAU); ctx.fill();
  }

  // karşı kıyı siluet: tepeler, kubbeler, minareler
  const shoreY = y + h * 0.6;
  const sil = rgb(mixRgb([18, 20, 48], [70, 64, 110], env.dawn));
  ctx.fillStyle = sil;
  ctx.beginPath(); ctx.moveTo(x, shoreY);
  for (let i = 0; i <= 20; i++) {
    const px = x + (i / 20) * w;
    ctx.lineTo(px, shoreY - 16 - noise1(i * 0.7) * 36);
  }
  ctx.lineTo(x + w, shoreY + 40); ctx.lineTo(x, shoreY + 40); ctx.closePath(); ctx.fill();
  // cami silueti (özgün, genel form)
  const cx = x + w * 0.22, cy = shoreY - 40;
  ctx.beginPath(); ctx.arc(cx, cy, 34, Math.PI, 0); ctx.fill();
  ctx.beginPath(); ctx.arc(cx - 42, cy + 12, 18, Math.PI, 0); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + 42, cy + 12, 18, Math.PI, 0); ctx.fill();
  ctx.fillRect(cx - 60, cy + 10, 120, 30);
  for (const mxx of [cx - 76, cx + 72]) {
    ctx.fillRect(mxx, cy - 70, 6, 110);
    ctx.beginPath(); ctx.moveTo(mxx - 2, cy - 70); ctx.lineTo(mxx + 3, cy - 96); ctx.lineTo(mxx + 8, cy - 70); ctx.fill();
  }
  // kule silueti
  const kx = x + w * 0.55;
  ctx.fillRect(kx - 12, shoreY - 110, 24, 90);
  ctx.beginPath(); ctx.moveTo(kx - 16, shoreY - 110); ctx.lineTo(kx, shoreY - 146); ctx.lineTo(kx + 16, shoreY - 110); ctx.fill();

  // şehir ışıkları
  for (let i = 0; i < 46; i++) {
    const lx = x + hash(i * 3.1) * w;
    const ly = shoreY - 8 - hash(i * 7.7) * 34 + 20;
    const on = 0.5 + 0.5 * Math.sin(t * (0.3 + hash(i) * 0.8) + i * 2);
    ctx.fillStyle = `rgba(255,${200 + (hash(i * 2) * 50) | 0},120,${(0.45 + on * 0.5) * (1 - env.dawn * 0.6)})`;
    ctx.fillRect(lx, ly, 4, 4);
  }

  // Boğaz suyu
  const wy = shoreY + 34;
  const wg = ctx.createLinearGradient(0, wy, 0, y + h);
  wg.addColorStop(0, rgb(mixRgb([20, 34, 78], [120, 120, 170], env.dawn)));
  wg.addColorStop(1, rgb(mixRgb([8, 14, 38], [60, 70, 120], env.dawn)));
  ctx.fillStyle = wg; ctx.fillRect(x, wy, w, y + h - wy);
  // ışık yansımaları
  for (let i = 0; i < 26; i++) {
    const rx = x + hash(i * 5.3) * w;
    const ry = wy + 10 + hash(i * 1.9) * (y + h - wy - 20);
    const wob = Math.sin(t * 1.6 + i) * 8;
    ctx.fillStyle = `rgba(255,214,140,${0.25 + 0.2 * Math.sin(t * 2 + i)})`;
    ctx.fillRect(rx + wob, ry, 18 + hash(i) * 20, 3);
  }
  // asma köprü
  const by = wy - 4;
  ctx.strokeStyle = rgb(mixRgb([30, 32, 70], [90, 84, 130], env.dawn));
  ctx.lineWidth = 6;
  const t1 = x + w * 0.38, t2 = x + w * 0.86;
  ctx.beginPath(); ctx.moveTo(x - 20, by); ctx.lineTo(x + w + 20, by); ctx.stroke();
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(t1, by + 6); ctx.lineTo(t1, by - 120); ctx.moveTo(t2, by + 6); ctx.lineTo(t2, by - 120); ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - 20, by - 30); ctx.quadraticCurveTo((x + t1) / 2, by - 10, t1, by - 118);
  ctx.quadraticCurveTo((t1 + t2) / 2, by - 10, t2, by - 118);
  ctx.quadraticCurveTo(t2 + 60, by - 40, x + w + 20, by - 30); ctx.stroke();
  // köprü ışıkları (renk döngüsü)
  for (let i = 0; i < 18; i++) {
    const px = lerp(x, x + w, i / 17);
    const hue = (t * 30 + i * 12) % 360;
    ctx.fillStyle = `hsla(${hue},80%,70%,${0.7 * (1 - env.dawn * 0.7)})`;
    ctx.fillRect(px, by - 4, 5, 5);
  }
  // vapur
  const fx = x + ((t * 14) % (w + 200)) - 100;
  ctx.fillStyle = sil; roundRect(ctx, fx, wy + 40, 90, 20, 6); ctx.fill();
  ctx.fillRect(fx + 26, wy + 26, 36, 16);
  ctx.fillStyle = 'rgba(255,230,160,0.9)';
  for (let k = 0; k < 4; k++) ctx.fillRect(fx + 30 + k * 8, wy + 31, 4, 4);

  // yağmur (dış)
  if (env.rain > 0.02) {
    ctx.strokeStyle = `rgba(190,210,255,${0.35 * env.rain})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    const n = (40 + env.rain * 90) | 0;
    for (let i = 0; i < n; i++) {
      const sp = 900 + hash(i) * 500;
      const rx = x + ((hash(i * 1.3) * w + t * 60) % w);
      const ry = y + ((hash(i * 2.7) * h + t * sp) % h);
      ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 26);
    }
    ctx.stroke();
  }
  // kar (dış): yavaş, salınarak düşen taneler + çatılarda beyaz örtü
  if (env.snow > 0.02) {
    ctx.fillStyle = `rgba(245,248,255,${0.9 * env.snow})`;
    for (let i = 0; i < 110; i++) {
      const sp = 40 + hash(i * 1.1) * 50, r = 2 + hash(i * 4.3) * 4;
      const sx = x + ((hash(i * 2.9) * w + Math.sin(t * 0.7 + i) * 18) % w);
      const sy = y + ((hash(i * 5.7) * h + t * sp) % h);
      ctx.beginPath(); ctx.arc(sx, sy, r, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = `rgba(235,240,255,${0.35 * env.snow})`;
    ctx.fillRect(x, y + h - 30, w, 30);
  }
  ctx.restore();
}

/* ---------- 3. Pencere camı damlaları + çerçeve ---------- */
export function drawWindowFrame(ctx, env) {
  const { x, y, w, h } = LAYOUT.win;
  const t = env.t;
  // cam damlaları
  if (env.rain > 0.02) {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    for (let i = 0; i < 26; i++) {
      const dx = x + 10 + hash(i * 9.1) * (w - 20);
      const speed = 20 + hash(i * 4.4) * 70;
      const dy = y + ((hash(i * 6.2) * h + t * speed) % (h + 40)) - 20;
      ctx.fillStyle = `rgba(210,225,255,${0.45 * env.rain})`;
      ctx.beginPath(); ctx.ellipse(dx, dy, 4, 6, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = `rgba(210,225,255,${0.15 * env.rain})`;
      ctx.fillRect(dx - 1, dy - 40, 2, 34);
    }
    ctx.restore();
  }
  // buğulu / buzlu cam kenarı (kar)
  if (env.snow > 0.02) {
    const g = ctx.createRadialGradient(x + w / 2, y + h / 2, Math.min(w, h) * 0.3, x + w / 2, y + h / 2, Math.max(w, h) * 0.62);
    g.addColorStop(0, 'rgba(230,238,255,0)'); g.addColorStop(1, `rgba(230,238,255,${0.4 * env.snow})`);
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  }
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = 10;
  ctx.fillStyle = '#2a2f55';
  // çerçeve dış
  ctx.strokeRect(x, y, w, h);
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.moveTo(x, y + h * 0.42); ctx.lineTo(x + w, y + h * 0.42); ctx.stroke();
  // pervaz
  ctx.fillStyle = '#3a3566';
  roundRect(ctx, x - 30, y + h, w + 60, 34, 8); ctx.fill();
  ctx.lineWidth = 6; ctx.stroke();
}

/* ---------- 4. Perde ---------- */
export function drawCurtain(ctx, env) {
  const { x, y, w, h } = LAYOUT.win;
  const t = env.t;
  const sway = Math.sin(t * 0.8) * 10 + Math.sin(t * 1.9) * 4 + env.wind * Math.sin(t * 3) * 18;
  // korniş
  ctx.fillStyle = INK; roundRect(ctx, x - 50, y - 44, w + 140, 14, 7); ctx.fill();
  const cx = x + w - 30;
  ctx.fillStyle = rgb(env.curtain);
  ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx, y - 36);
  ctx.lineTo(cx + 150, y - 36);
  ctx.bezierCurveTo(cx + 160, y + h * 0.4, cx + 140 + sway, y + h * 0.8, cx + 150 + sway * 1.4, y + h + 60);
  ctx.lineTo(cx + 40 + sway * 1.6, y + h + 60);
  ctx.bezierCurveTo(cx + 30 + sway, y + h * 0.7, cx - 20 + sway * 0.4, y + h * 0.3, cx, y - 36);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // kıvrımlar
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  for (let k = 1; k < 4; k++) {
    const kx = cx + k * 36;
    ctx.beginPath(); ctx.moveTo(kx, y - 30);
    ctx.quadraticCurveTo(kx + sway * 0.5, y + h * 0.5, kx + sway * (1 + k * 0.1), y + h + 50); ctx.stroke();
  }
  // sol küçük perde
  ctx.fillStyle = rgb(env.curtain); ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x - 46, y - 36); ctx.lineTo(x + 30, y - 36);
  ctx.bezierCurveTo(x + 40 + sway * 0.3, y + h * 0.5, x + 10 + sway * 0.6, y + h * 0.8, x + 20 + sway * 0.7, y + h + 60);
  ctx.lineTo(x - 46, y + h + 60); ctx.closePath(); ctx.fill(); ctx.stroke();
}

/* ---------- 5. Komodin, lamba, saat, çay, kahve ---------- */
export function drawNightstand(ctx, env) {
  const s = LAYOUT.stand;
  const t = env.t;
  // lamba ışığı (önce, arkada)
  if (env.lamp > 0.02) {
    const lg = ctx.createRadialGradient(s.x + 70, s.y - 120, 20, s.x + 70, s.y - 120, 520);
    lg.addColorStop(0, `rgba(255,196,120,${0.42 * env.lamp})`);
    lg.addColorStop(1, 'rgba(255,170,90,0)');
    ctx.fillStyle = lg; ctx.fillRect(s.x - 500, s.y - 640, 1100, 1100);
  }
  softShadow(ctx, s.x + s.w / 2, s.y + s.h + 6, s.w * 0.7, 26, 0.5);
  ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
  ctx.fillStyle = '#2b2a4a';
  roundRect(ctx, s.x, s.y, s.w, s.h, 12); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(s.x + 14, s.y + 120); ctx.lineTo(s.x + s.w - 14, s.y + 120); ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(s.x + s.w / 2, s.y + 70, 7, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(s.x + s.w / 2, s.y + 190, 7, 0, TAU); ctx.fill();
  // lamba
  const lx = s.x + 70;
  ctx.fillStyle = '#2e5a4c';
  ctx.beginPath(); ctx.ellipse(lx, s.y - 6, 48, 12, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillRect(lx - 6, s.y - 130, 12, 124); ctx.strokeRect(lx - 6, s.y - 130, 12, 124);
  ctx.fillStyle = env.lamp > 0.3 ? '#f2c27a' : '#3f6f5f';
  ctx.beginPath(); ctx.moveTo(lx - 80, s.y - 120); ctx.quadraticCurveTo(lx, s.y - 250, lx + 80, s.y - 120); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.moveTo(lx + 20, s.y - 214); ctx.quadraticCurveTo(lx + 70, s.y - 180, lx + 80, s.y - 120); ctx.lineTo(lx + 40, s.y - 120); ctx.closePath(); ctx.fill();
  // dijital saat
  const cx = s.x + 130, cy = s.y - 78;
  const glow = 0.5 + 0.5 * env.clockGlow;
  const cg = ctx.createRadialGradient(cx + 50, cy + 36, 5, cx + 50, cy + 36, 120 + env.clockGlow * 60);
  cg.addColorStop(0, `rgba(255,60,60,${0.35 * glow})`); cg.addColorStop(1, 'rgba(255,40,40,0)');
  ctx.fillStyle = cg; ctx.fillRect(cx - 120, cy - 120, 340, 300);
  ctx.fillStyle = '#5a2b2b'; roundRect(ctx, cx, cy, 110, 74, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1a0e10'; roundRect(ctx, cx + 10, cy + 12, 90, 50, 6); ctx.fill();
  ctx.fillStyle = `rgba(255,70,70,${0.85 + 0.15 * glow})`;
  ctx.font = 'bold 38px "Courier New", monospace';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const colon = Math.floor(t) % 2 === 0;
  const txt = env.clockText.replace(':', colon ? ':' : ' ');
  ctx.fillText(txt, cx + 55, cy + 38);
}

/** İnce belli Türk çay bardağı. hold=true ise karakter elinde (komodinde çizilmez). */
export function drawTeaGlass(ctx, x, y, s = 1, t = 0, steam = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
  // tabak
  ctx.fillStyle = '#c9d6e8'; ctx.beginPath(); ctx.ellipse(0, 4, 40, 10, 0, 0, TAU); ctx.fill(); ctx.stroke();
  // bardak (ince bel)
  ctx.fillStyle = '#b5401f';
  ctx.beginPath();
  ctx.moveTo(-18, 0); ctx.bezierCurveTo(-22, -20, -10, -30, -14, -44);
  ctx.bezierCurveTo(-20, -60, -24, -70, -22, -82);
  ctx.lineTo(22, -82); ctx.bezierCurveTo(24, -70, 20, -60, 14, -44);
  ctx.bezierCurveTo(10, -30, 22, -20, 18, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-14, -78, 5, 30);
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(-22, -82, 44, 9);
  // buhar
  if (steam > 0.02) drawSteam(ctx, 0, -92, t, steam);
  ctx.restore();
}

export function drawCoffeeCup(ctx, x, y, s = 1, t = 0, steam = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineWidth = 5; ctx.strokeStyle = INK;
  ctx.fillStyle = '#d9cbb5'; ctx.beginPath(); ctx.ellipse(0, 4, 38, 10, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e9e4f2';
  ctx.beginPath(); ctx.moveTo(-24, -46); ctx.lineTo(24, -46); ctx.quadraticCurveTo(24, 0, 0, 0); ctx.quadraticCurveTo(-24, 0, -24, -46); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(30, -26, 10, -1.2, 1.4); ctx.stroke();
  ctx.fillStyle = '#5a3420'; ctx.beginPath(); ctx.ellipse(0, -44, 22, 5, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#2e5a4c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-20, -30); ctx.lineTo(20, -30); ctx.stroke();
  if (steam > 0.02) drawSteam(ctx, 0, -56, t, steam);
  ctx.restore();
}

export function drawSteam(ctx, x, y, t, a = 1) {
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineWidth = 5;
  for (let k = 0; k < 3; k++) {
    const ph = (t * 0.6 + k / 3) % 1;
    ctx.strokeStyle = `rgba(255,255,255,${0.45 * a * Math.sin(ph * Math.PI)})`;
    ctx.beginPath();
    const ox = (k - 1) * 12;
    for (let i = 0; i <= 10; i++) {
      const yy = y - i * 7 - ph * 30;
      const xx = x + ox + Math.sin(i * 0.7 + t * 3 + k) * 6;
      i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy);
    }
    ctx.stroke();
  }
  ctx.restore();
}

/** Pencere pervazındaki çay ve kahve (karakter elindeyse orada çizilmez). */
export function drawSillItems(ctx, env, holding) {
  const { x, y, w, h } = LAYOUT.win;
  if (holding !== 'tea') drawTeaGlass(ctx, x + w - 150, y + h + 2, 0.8, env.t, env.steam);
  if (holding !== 'coffee') drawCoffeeCup(ctx, x + w - 50, y + h + 2, 0.8, env.t + 1.3, env.steam * 0.8);
}

/* ---------- 6. Yatak ---------- */
export function drawBedBase(ctx, env) {
  const b = LAYOUT.bed;
  softShadow(ctx, b.x + b.w / 2, b.y + 300, b.w * 0.62, 40, 0.5);
  ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
  // başlık
  ctx.fillStyle = '#2a2448';
  roundRect(ctx, b.x + 10, b.y - 120, 70, 330, 16); ctx.fill(); ctx.stroke();
  // şilte
  ctx.fillStyle = '#4b4570';
  roundRect(ctx, b.x, b.y + 60, b.w, 170, 26); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d8d3ea';
  roundRect(ctx, b.x, b.y, b.w, 90, 30); ctx.fill(); ctx.stroke();
  // ayaklar
  ctx.fillStyle = '#1d1838';
  ctx.fillRect(b.x + 40, b.y + 230, 34, 60); ctx.fillRect(b.x + b.w - 74, b.y + 230, 34, 60);
  // yastık
  const p = LAYOUT.pillow;
  ctx.fillStyle = '#4f7a46';
  ctx.beginPath();
  ctx.moveTo(p.x + 20, p.y + 30);
  ctx.quadraticCurveTo(p.x + p.w / 2, p.y - 10, p.x + p.w - 10, p.y + 30);
  ctx.quadraticCurveTo(p.x + p.w + 20, p.y + p.h / 2, p.x + p.w - 10, p.y + p.h - 10);
  ctx.quadraticCurveTo(p.x + p.w / 2, p.y + p.h + 18, p.x + 20, p.y + p.h - 10);
  ctx.quadraticCurveTo(p.x - 14, p.y + p.h / 2, p.x + 20, p.y + 30);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.moveTo(p.x + 60, p.y + 50); ctx.quadraticCurveTo(p.x + 90, p.y + 70, p.x + 80, p.y + 110); ctx.stroke();
}

/** Battaniye; lying=1 iken karakterin gövdesini örter, bump = vücut kabarıklığı. */
export function drawBlanket(ctx, env, lying, toss = 0) {
  const b = LAYOUT.bed;
  const t = env.t;
  const breathe = Math.sin(t * 1.4) * 4 * lying;
  const topY = b.y + 40 - lying * 60 + breathe;
  ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
  ctx.fillStyle = rgb(env.blanket);
  ctx.beginPath();
  const startX = b.x + 250 + lying * 75;
  ctx.moveTo(startX, b.y + 120);
  ctx.bezierCurveTo(startX + 10, topY - 10, startX + 120 + toss * 20, topY - 30 * lying, startX + 260, topY + 10);
  ctx.bezierCurveTo(startX + 380, topY + 30 + toss * 10, startX + 480, topY + 50, b.x + b.w + 10, b.y + 70);
  ctx.lineTo(b.x + b.w + 10, b.y + 250);
  ctx.quadraticCurveTo(b.x + b.w / 2 + 120, b.y + 280, startX - 30, b.y + 240);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  for (let k = 0; k < 4; k++) {
    const kx = startX + 140 + k * 110;
    ctx.beginPath(); ctx.moveTo(kx, topY + 30 + k * 8); ctx.quadraticCurveTo(kx + 30, b.y + 160, kx - 10, b.y + 240); ctx.stroke();
  }
}

/* ---------- 6b. Zemin süsleri: halı, saksı, kitaplar, terlik ---------- */
export function drawFloorDecor(ctx, env) {
  const t = env.t;
  ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
  // halı
  ctx.fillStyle = '#3b2f5c';
  ctx.beginPath(); ctx.ellipse(560, 1700, 470, 110, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(243,223,160,0.35)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(560, 1700, 400, 80, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 6;
  // terlikler
  ctx.fillStyle = '#6d5fa8';
  ctx.beginPath(); ctx.ellipse(480, 1690, 46, 20, -0.15, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(570, 1702, 46, 20, 0.12, 0, TAU); ctx.fill(); ctx.stroke();
  // saksı + bitki (hafif sallanır)
  const px = 960, py = 1640;
  ctx.fillStyle = '#8a4a3a';
  ctx.beginPath(); ctx.moveTo(px - 60, py - 90); ctx.lineTo(px + 60, py - 90); ctx.lineTo(px + 44, py); ctx.lineTo(px - 44, py); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3f7a4a';
  for (let k = 0; k < 6; k++) {
    const a = -Math.PI / 2 + (k - 2.5) * 0.38 + Math.sin(t * 0.8 + k) * 0.04 * (1 + env.wind * 3);
    ctx.save(); ctx.translate(px, py - 90); ctx.rotate(a);
    ctx.beginPath(); ctx.ellipse(70, 0, 70, 20, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  // kitap yığını
  const bx = 90, by = 1790;
  [['#2f6b5c', 150], ['#5a50c4', 130], ['#b5401f', 140]].forEach(([c, w], i) => {
    ctx.fillStyle = c; roundRect(ctx, bx + i * 6, by - (i + 1) * 34, w, 34, 6); ctx.fill(); ctx.stroke();
  });
}

/** Doğal, yumuşak temas gölgesi (radyal degrade). */
export function softShadow(ctx, x, y, rx, ry, a = 0.35) {
  if (a <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, rx * 0.2, 0, 0, rx);
  g.addColorStop(0, `rgba(5,4,20,${a})`); g.addColorStop(1, 'rgba(5,4,20,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.fill(); ctx.restore();
}

/* ---------- 7. Atmosfer kaplaması ---------- */
export function drawAtmosphere(ctx, env) {
  if (env.tintA > 0.01) { ctx.fillStyle = rgb(env.tint, env.tintA); ctx.fillRect(0, -600, W, H + 1200); }
  const v = env.vignette;
  if (v > 0.01) {
    const g = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.25, W / 2, H * 0.5, H * 0.75);
    g.addColorStop(0, 'rgba(0,0,10,0)'); g.addColorStop(1, `rgba(0,0,12,${v})`);
    ctx.fillStyle = g; ctx.fillRect(0, -600, W, H + 1200);
  }
}
