// Beyaz-gri lekeli kedi "Simit": uyuma, oturma, yürüme, esneme, kuyruk sallama, mırlama.
import { TAU, clamp, approach } from '../engine/util.js';

const INK = '#141225', FUR = '#f4f1ee', SPOT = '#8e8ea3', SPOT2 = '#5f5f74', NOSE = '#f2a1b5';

export function createCat() {
  return { x: 700, y: 1330, tx: 700, ty: 1330, face: -1, pose: 'sleep', want: 'sleep', walk: 0, yawnAt: 6, yawn: 0, purr: 0, heart: 0 };
}

/** Kediyi hedefe yürüt; varınca istenen poza geç. */
export function updateCat(cat, dt, t) {
  const dx = cat.tx - cat.x, dy = cat.ty - cat.y;
  const dist = Math.hypot(dx, dy);
  if (dist > 6) {
    cat.pose = 'walk';
    const sp = 170 * dt;
    cat.x += (dx / dist) * Math.min(sp, dist);
    cat.y += (dy / dist) * Math.min(sp, dist);
    cat.face = dx < 0 ? -1 : 1;
    cat.walk += dt * 9;
  } else {
    cat.pose = cat.want;
  }
  // ara sıra esneme
  if (cat.pose === 'sit' && t > cat.yawnAt) { cat.yawn = 1; cat.yawnAt = t + 9 + Math.random() * 8; }
  cat.yawn = Math.max(0, cat.yawn - dt * 0.7);
  cat.heart = Math.max(0, cat.heart - dt * 0.4);
}

function ear(ctx, x, y, s, inner = true) {
  ctx.beginPath(); ctx.moveTo(x - 16 * s, y + 6); ctx.lineTo(x, y - 26); ctx.lineTo(x + 16 * s, y + 6); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (inner) { ctx.fillStyle = NOSE; ctx.beginPath(); ctx.moveTo(x - 7 * s, y + 2); ctx.lineTo(x, y - 14); ctx.lineTo(x + 7 * s, y + 2); ctx.fill(); ctx.fillStyle = FUR; }
}

function catHead(ctx, t, opts) {
  ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.fillStyle = FUR;
  ear(ctx, -26, -26, 1); ctx.fillStyle = SPOT; ear(ctx, 26, -26, 1, false); ctx.fillStyle = FUR;
  ctx.beginPath(); ctx.ellipse(0, 0, 46, 40, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.save(); ctx.clip();
  ctx.fillStyle = SPOT; ctx.beginPath(); ctx.ellipse(26, -18, 26, 22, 0.3, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, 0, 46, 40, 0, 0, TAU); ctx.stroke();
  // gözler
  ctx.fillStyle = INK; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineCap = 'round';
  const closed = opts.closed || Math.sin(t * 0.9) > 0.97;
  for (const ex of [-17, 17]) {
    if (closed) { ctx.beginPath(); ctx.arc(ex, 0, 8, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
    else { ctx.beginPath(); ctx.ellipse(ex, 0, 6, 8, 0, 0, TAU); ctx.fill(); }
  }
  // burun + ağız
  ctx.fillStyle = NOSE; ctx.beginPath(); ctx.moveTo(-5, 12); ctx.lineTo(5, 12); ctx.lineTo(0, 18); ctx.closePath(); ctx.fill();
  if (opts.yawn > 0.05) {
    ctx.fillStyle = '#7a2a44'; ctx.beginPath(); ctx.ellipse(0, 26, 9, 4 + opts.yawn * 12, 0, 0, TAU); ctx.fill();
  } else {
    ctx.beginPath(); ctx.moveTo(0, 18); ctx.quadraticCurveTo(-6, 26, -12, 22); ctx.moveTo(0, 18); ctx.quadraticCurveTo(6, 26, 12, 22); ctx.stroke();
  }
  // bıyık
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(20,18,37,0.7)';
  for (const sgn of [-1, 1]) for (let k = 0; k < 2; k++) {
    ctx.beginPath(); ctx.moveTo(sgn * 20, 16 + k * 6); ctx.lineTo(sgn * 54, 12 + k * 10); ctx.stroke();
  }
}

function tail(ctx, x, y, t, amp, len = 90, up = 1) {
  ctx.lineCap = 'round';
  const sw = Math.sin(t * 2.2) * amp;
  const path = () => { ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x + 40, y - 10 * up, x + 50 + sw, y - 60 * up, x + 20 + sw * 1.5, y - len * up); };
  ctx.strokeStyle = INK; ctx.lineWidth = 24; path(); ctx.stroke();
  ctx.strokeStyle = SPOT; ctx.lineWidth = 14; path(); ctx.stroke();
}

export function drawCat(ctx, cat, t, alpha = 1) {
  if (alpha <= 0.01) return;
  ctx.save(); ctx.globalAlpha *= alpha;
  ctx.translate(cat.x, cat.y);
  ctx.scale(cat.face, 1);
  ctx.lineJoin = 'round';
  if (cat.pose === 'sleep') {
    const br = 1 + Math.sin(t * 1.6) * 0.03;
    tail(ctx, 50, 10, t * 0.3, 6, 40, -0.6);
    ctx.save(); ctx.scale(1, br);
    ctx.fillStyle = FUR; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(10, -10, 80, 46, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.clip(); ctx.fillStyle = SPOT; ctx.beginPath(); ctx.ellipse(40, -40, 40, 28, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = SPOT2; ctx.beginPath(); ctx.ellipse(-10, -50, 18, 12, 0, 0, TAU); ctx.fill(); ctx.restore();
    ctx.beginPath(); ctx.ellipse(10, -10, 80, 46, 0, 0, TAU); ctx.stroke();
    ctx.restore();
    ctx.save(); ctx.translate(-50, -14); ctx.scale(0.8, 0.8); ctx.rotate(-0.2);
    catHead(ctx, t, { closed: true, yawn: 0 }); ctx.restore();
    // Zzz
    ctx.scale(cat.face, 1);
    ctx.fillStyle = 'rgba(230,230,255,0.8)'; ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
    const ph = (t * 0.5) % 1;
    ctx.globalAlpha *= Math.sin(ph * Math.PI);
    ctx.fillText('z', -40 * cat.face + ph * 20, -70 - ph * 40);
    ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
    ctx.fillText('z', -20 * cat.face + ph * 30, -100 - ph * 40);
  } else if (cat.pose === 'walk') {
    const ph = cat.walk;
    ctx.fillStyle = FUR; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    for (const [lx, o] of [[-40, 0], [-20, Math.PI], [30, Math.PI], [50, 0]]) {
      const sw = Math.sin(ph + o) * 12;
      ctx.beginPath(); ctx.moveTo(lx, -20); ctx.lineTo(lx + sw, 30); ctx.lineWidth = 18; ctx.strokeStyle = INK; ctx.stroke();
      ctx.lineWidth = 9; ctx.strokeStyle = FUR; ctx.stroke();
    }
    tail(ctx, 60, -30, t, 14, 80, 1);
    const bob = Math.abs(Math.sin(ph)) * 4;
    ctx.fillStyle = FUR; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(5, -30 - bob, 72, 36, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.clip(); ctx.fillStyle = SPOT; ctx.beginPath(); ctx.ellipse(30, -60, 34, 22, 0, 0, TAU); ctx.fill(); ctx.restore();
    ctx.beginPath(); ctx.ellipse(5, -30 - bob, 72, 36, 0, 0, TAU); ctx.stroke();
    ctx.save(); ctx.translate(-70, -62 - bob); ctx.scale(0.8, 0.8); catHead(ctx, t, { closed: false, yawn: 0 }); ctx.restore();
  } else { // sit
    tail(ctx, 40, 0, t, 10 + cat.purr * 8, 70, 0.9);
    ctx.fillStyle = FUR; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-40, 0); ctx.bezierCurveTo(-56, -60, -30, -110, 0, -110); ctx.bezierCurveTo(30, -110, 56, -60, 44, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.clip(); ctx.fillStyle = SPOT; ctx.beginPath(); ctx.ellipse(30, -50, 30, 40, 0, 0, TAU); ctx.fill(); ctx.restore();
    ctx.beginPath(); ctx.moveTo(-40, 0); ctx.bezierCurveTo(-56, -60, -30, -110, 0, -110); ctx.bezierCurveTo(30, -110, 56, -60, 44, 0); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-18, -2, 14, 9, 0, 0, TAU); ctx.ellipse(18, -2, 14, 9, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.translate(0, -140); ctx.rotate(Math.sin(t * 0.7) * 0.08);
    catHead(ctx, t, { closed: cat.purr > 0.5, yawn: Math.sin(clamp(cat.yawn) * Math.PI) }); ctx.restore();
    if (cat.purr > 0.05) {
      ctx.scale(cat.face, 1);
      ctx.strokeStyle = `rgba(255,220,240,${cat.purr * 0.7})`; ctx.lineWidth = 3;
      for (let k = 0; k < 2; k++) { const r = 70 + ((t * 30 + k * 20) % 40); ctx.beginPath(); ctx.arc(0, -90, r, -2.6, -2.1); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -90, r, -1.0, -0.5); ctx.stroke(); }
    }
  }
  ctx.restore();
}

export { approach };
