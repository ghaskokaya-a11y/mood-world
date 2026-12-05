// MOOD WORLD özgün karakteri: "Ay" — mor ten, hilalli örgü bere, büyük kulaklık.
// Tamamen prosedürel vektör çizim; ön / yan / arka / yatar pozlar.
import { TAU, clamp, lerp, roundRect } from '../engine/util.js';
import { drawTeaGlass, drawCoffeeCup } from '../scenes/room.js';

export const PALETTE = {
  skin: '#6d63db', skinShade: '#5a50c4', ink: '#141225',
  beanie: '#1d2347', beanieRib: '#2c3466', moon: '#f3dfa0',
  phones: '#2f6b5c', phonesDark: '#1f4a40', sweater: '#2d5547', sweaterDark: '#234338',
  blush: 'rgba(255,140,190,0.45)', tear: '#9fd2ff',
};
const R = 104; // baş yarıçapı

/* ---------- Parçalar ---------- */
function headphonesBand(ctx, r) {
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 22; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, 0, r + 18, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  ctx.strokeStyle = PALETTE.phones; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.arc(0, 0, r + 18, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
}
function earCup(ctx, x, y, glow = 0) {
  ctx.lineWidth = 6; ctx.strokeStyle = PALETTE.ink;
  ctx.fillStyle = PALETTE.phonesDark; roundRect(ctx, x - 26, y - 44, 52, 88, 22); ctx.fill(); ctx.stroke();
  ctx.fillStyle = PALETTE.phones; roundRect(ctx, x - 16, y - 32, 32, 64, 14); ctx.fill();
  if (glow > 0.01) { ctx.fillStyle = `rgba(150,255,220,${glow})`; ctx.beginPath(); ctx.arc(x, y, 6, 0, TAU); ctx.fill(); }
}
function beanie(ctx, r, back = false) {
  ctx.lineWidth = 7; ctx.strokeStyle = PALETTE.ink; ctx.lineJoin = 'round';
  // kubbe
  ctx.fillStyle = PALETTE.beanie;
  ctx.beginPath();
  ctx.moveTo(-r - 6, -r * 0.18);
  ctx.bezierCurveTo(-r - 10, -r * 1.25, r + 10, -r * 1.25, r + 6, -r * 0.18);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // ribler
  ctx.strokeStyle = PALETTE.beanieRib; ctx.lineWidth = 4;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath(); ctx.moveTo(i * 26, -r * 0.3); ctx.quadraticCurveTo(i * 22, -r * 0.8, i * 12, -r * 1.02); ctx.stroke();
  }
  // katlanmış bant
  ctx.fillStyle = PALETTE.beanieRib; ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 7;
  roundRect(ctx, -r - 12, -r * 0.42, 2 * r + 24, r * 0.4, 18); ctx.fill(); ctx.stroke();
  if (!back) {
    // özgün hilal + küçük yıldız
    ctx.fillStyle = PALETTE.moon;
    ctx.beginPath(); ctx.arc(-r * 0.42, -r * 0.22, 15, 0, TAU); ctx.fill();
    ctx.fillStyle = PALETTE.beanieRib;
    ctx.beginPath(); ctx.arc(-r * 0.42 + 7, -r * 0.26, 13, 0, TAU); ctx.fill();
    ctx.fillStyle = PALETTE.moon;
    star(ctx, -r * 0.2, -r * 0.3, 5);
  }
}
function star(ctx, x, y, s) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? s * 0.45 : s;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath(); ctx.fill();
}

/** Yüz: göz (kırpma/açıklık), bakış, ağız, yanak, gözyaşı. */
function face(ctx, p, side = 0) {
  const eo = clamp(p.eyeOpen * (1 - p.blink));
  const lx = p.lookX * 10, ly = p.lookY * 8;
  const ex = side ? [44] : [-38, 38];
  ctx.fillStyle = PALETTE.ink; ctx.strokeStyle = PALETTE.ink; ctx.lineCap = 'round';
  for (const x0 of ex) {
    const x = x0 + lx, y = 14 + ly;
    if (eo < 0.18) {
      ctx.lineWidth = 6; ctx.beginPath();
      if (p.smile > 0.3) ctx.arc(x, y + 4, 12, Math.PI * 1.1, Math.PI * 1.9); // mutlu kapalı göz ⌒
      else ctx.arc(x, y - 6, 12, Math.PI * 0.15, Math.PI * 0.85);           // uykulu ‿
      ctx.stroke();
    } else {
      ctx.beginPath(); ctx.ellipse(x, y, 12, 17 * eo, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.arc(x + 4, y - 6 * eo, 4, 0, TAU); ctx.fill();
      ctx.fillStyle = PALETTE.ink;
      if (p.lid > 0.05) { // yarı kapalı göz kapağı
        ctx.fillStyle = PALETTE.skin;
        ctx.fillRect(x - 15, y - 20, 30, 20 * p.lid + 2);
        ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(x - 15, y - 20 + 20 * p.lid); ctx.lineTo(x + 15, y - 20 + 20 * p.lid); ctx.stroke();
        ctx.fillStyle = PALETTE.ink;
      }
    }
  }
  // kaş (kaygı/hüzün için)
  if (Math.abs(p.brow) > 0.05) {
    ctx.lineWidth = 5;
    for (const x0 of ex) {
      const dir = x0 < 0 ? 1 : -1;
      ctx.beginPath(); ctx.moveTo(x0 - 14, -12 + p.brow * 8 * dir); ctx.lineTo(x0 + 14, -12 - p.brow * 8 * dir); ctx.stroke();
    }
  }
  // ağız
  const mx = side ? 52 : 0, my = 58;
  ctx.lineWidth = 6; ctx.beginPath();
  if (p.mouthOpen > 0.1) {
    ctx.fillStyle = '#3a1630';
    ctx.ellipse(mx, my, 10, 6 + p.mouthOpen * 10, 0, 0, TAU); ctx.fill();
  } else {
    const w = side ? 10 : 16;
    ctx.moveTo(mx - w, my); ctx.quadraticCurveTo(mx, my + p.smile * 18, mx + w, my - (side ? p.smile * 4 : 0)); ctx.stroke();
  }
  // yanak
  if (p.smile > 0.35 || p.blushBoost > 0) {
    ctx.fillStyle = PALETTE.blush;
    for (const x0 of ex) { ctx.beginPath(); ctx.ellipse(x0 + (x0 < 0 ? -12 : 12), 44, 16, 9, 0, 0, TAU); ctx.fill(); }
  }
  // gözyaşı
  if (p.tears > 0.02) {
    for (const x0 of ex) {
      const ph = (p.t * 0.5 + (x0 > 0 ? 0.5 : 0)) % 1;
      const ty = 30 + ph * 60;
      ctx.fillStyle = `rgba(159,210,255,${p.tears * (1 - ph)})`;
      ctx.beginPath(); ctx.moveTo(x0 + 4, ty - 12); ctx.quadraticCurveTo(x0 + 14, ty + 4, x0 + 4, ty + 8);
      ctx.quadraticCurveTo(x0 - 6, ty + 4, x0 + 4, ty - 12); ctx.fill();
    }
  }
}

function headFront(ctx, p) {
  ctx.lineWidth = 7; ctx.strokeStyle = PALETTE.ink;
  headphonesBand(ctx, R);
  ctx.fillStyle = PALETTE.skin;
  ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill(); ctx.stroke();
  // hafif gölge
  ctx.fillStyle = 'rgba(40,20,120,0.18)';
  ctx.beginPath(); ctx.arc(0, 0, R - 4, Math.PI * 0.1, Math.PI * 0.9); ctx.arc(0, -20, R - 10, Math.PI * 0.9, Math.PI * 0.1, true); ctx.fill();
  face(ctx, p);
  beanie(ctx, R);
  earCup(ctx, -R - 6, 8, p.music); earCup(ctx, R + 6, 8, p.music);
}

function headBack(ctx, p) {
  ctx.lineWidth = 7; ctx.strokeStyle = PALETTE.ink;
  ctx.fillStyle = PALETTE.skinShade;
  ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill(); ctx.stroke();
  // ense (bere arka tarafı daha aşağı iner)
  ctx.save(); ctx.translate(0, 18); beanie(ctx, R, true); ctx.restore();
  headphonesBand(ctx, R);
  earCup(ctx, -R - 6, 14, p.music); earCup(ctx, R + 6, 14, p.music);
}

function headSide(ctx, p) {
  ctx.lineWidth = 7; ctx.strokeStyle = PALETTE.ink;
  ctx.fillStyle = PALETTE.skin;
  ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill(); ctx.stroke();
  face(ctx, p, 1);
  beanie(ctx, R, true);
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(-6, -R * 1.1); ctx.lineTo(-6, -10); ctx.stroke();
  ctx.strokeStyle = PALETTE.phones; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-6, -R * 1.1); ctx.lineTo(-6, -10); ctx.stroke();
  earCup(ctx, -6, 10, p.music);
}

function arm(ctx, x1, y1, x2, y2, bend) {
  const mx = (x1 + x2) / 2 + bend, my = (y1 + y2) / 2 + Math.abs(bend) * 0.4;
  ctx.lineCap = 'round';
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 44;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke();
  ctx.strokeStyle = PALETTE.sweater; ctx.lineWidth = 32;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke();
  ctx.fillStyle = PALETTE.skin; ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(x2, y2, 19, 0, TAU); ctx.fill(); ctx.stroke();
}

function torso(ctx, breath, back = false) {
  const s = 1 + breath * 0.025;
  ctx.save(); ctx.scale(1, s);
  ctx.lineWidth = 7; ctx.strokeStyle = PALETTE.ink; ctx.lineJoin = 'round';
  ctx.fillStyle = back ? PALETTE.sweaterDark : PALETTE.sweater;
  ctx.beginPath();
  ctx.moveTo(-70, 0);
  ctx.bezierCurveTo(-130, 10, -140, 120, -132, 250);
  ctx.quadraticCurveTo(0, 280, 132, 250);
  ctx.bezierCurveTo(140, 120, 130, 10, 70, 0);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  if (!back) {
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-40, 6); ctx.quadraticCurveTo(0, 36, 40, 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-110, 232); ctx.quadraticCurveTo(0, 256, 110, 232); ctx.stroke();
  }
  ctx.restore();
}

/* ---------- Pozlar ---------- */

/** Oturan, öne bakan. p.hold: 'tea' | 'coffee' | 'cat' | 'self' | 'wave' | 'none' */
export function drawSitting(ctx, x, y, p) {
  ctx.save(); ctx.translate(x, y);
  const bob = Math.sin(p.t * 1.3) * 3 * p.breathAmt;
  // bacaklar (bağdaş)
  ctx.lineWidth = 7; ctx.strokeStyle = PALETTE.ink; ctx.fillStyle = '#29254a';
  roundRect(ctx, -150, 230, 300, 80, 40); ctx.fill(); ctx.stroke();
  ctx.translate(0, bob);
  torso(ctx, Math.sin(p.t * 1.3) * p.breathAmt);
  // kollar
  const sip = p.sip;
  if (p.hold === 'tea' || p.hold === 'coffee') {
    const hx = 0, hy = lerp(150, 40, sip);
    arm(ctx, -100, 40, hx - 22, hy + 10, -30);
    arm(ctx, 100, 40, hx + 22, hy + 14, 30);
    ctx.save(); ctx.translate(hx, hy + 30);
    if (p.hold === 'tea') drawTeaGlass(ctx, 0, 0, 0.8, p.t, 1 - sip); else drawCoffeeCup(ctx, 0, 0, 0.85, p.t, 1 - sip);
    ctx.restore();
  } else if (p.hold === 'self') {
    arm(ctx, -100, 40, 70, 110, 60); arm(ctx, 100, 40, -70, 120, -60);
  } else if (p.hold === 'wave') {
    const wv = Math.sin(p.t * 9) * 18;
    arm(ctx, -100, 40, -110, 210, -10);
    arm(ctx, 100, 40, 190 + wv, -70, 60);
  } else if (p.hold === 'cat') {
    arm(ctx, -100, 40, -110, 210, -10);
    arm(ctx, 100, 40, 200, 150, 30);
  } else if (p.hold === 'write') {
    arm(ctx, -100, 40, -40, 190, -30); arm(ctx, 100, 40, 40 + Math.sin(p.t * 6) * 14, 196, 30);
    ctx.fillStyle = '#efe6cf'; ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 5;
    roundRect(ctx, -90, 200, 180, 70, 6); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#7c74b8'; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-70, 220 + i * 16); ctx.lineTo(70 - i * 30, 220 + i * 16); ctx.stroke(); }
  } else if (p.hold === 'book') {
    // açık kitap; ~8 sn'de bir sayfa çevrilir
    arm(ctx, -100, 40, -86, 196, -20); arm(ctx, 100, 40, 86, 196, 20);
    ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 5;
    ctx.fillStyle = '#8a5a7a'; roundRect(ctx, -104, 176, 208, 104, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f4ead2';
    roundRect(ctx, -96, 182, 94, 90, 4); ctx.fill(); ctx.stroke();
    roundRect(ctx, 2, 182, 94, 90, 4); ctx.fill(); ctx.stroke();
    const fl = (p.t % 8) / 0.8;
    if (fl < 1) { // çevrilen sayfa
      const wv = Math.cos(fl * Math.PI) * 94;
      ctx.fillStyle = '#fff6e0'; ctx.beginPath(); ctx.moveTo(0, 182); ctx.lineTo(wv, 186); ctx.lineTo(wv, 268); ctx.lineTo(0, 272); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.strokeStyle = '#9a90b8'; ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) for (const sx of [-84, 14]) { ctx.beginPath(); ctx.moveTo(sx, 200 + i * 16); ctx.lineTo(sx + 70 - (i % 2) * 18, 200 + i * 16); ctx.stroke(); }
  } else {
    arm(ctx, -100, 40, -110, 210, -10); arm(ctx, 100, 40, 110, 210, 10);
  }
  // baş
  ctx.translate(0, -R + 6 - (p.hold === 'tea' || p.hold === 'coffee' ? 0 : 0));
  ctx.rotate(p.tilt);
  headFront(ctx, p);
  ctx.restore();
}

/** Arkadan görünüm (pencereye bakarken). */
export function drawBack(ctx, x, y, p) {
  ctx.save(); ctx.translate(x, y);
  const bob = Math.sin(p.t * 1.1) * 3 * p.breathAmt;
  ctx.translate(0, bob);
  torso(ctx, Math.sin(p.t * 1.1) * p.breathAmt, true);
  // kollar öne gitmiş, sadece omuz uçları
  ctx.fillStyle = PALETTE.sweaterDark; ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.ellipse(-120, 70, 34, 60, 0.2, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(120, 70, 34, 60, -0.2, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.translate(0, -R + 10);
  ctx.rotate(p.tilt);
  headBack(ctx, p);
  ctx.restore();
}

/** Yan profil (karakter dosyası ve geçişler için). */
export function drawSide(ctx, x, y, p) {
  ctx.save(); ctx.translate(x, y);
  ctx.lineWidth = 7; ctx.strokeStyle = PALETTE.ink; ctx.fillStyle = '#29254a';
  roundRect(ctx, -60, 230, 200, 80, 40); ctx.fill(); ctx.stroke();
  ctx.save(); ctx.scale(0.72, 1); torso(ctx, Math.sin(p.t * 1.3) * p.breathAmt); ctx.restore();
  arm(ctx, 10, 40, 60, 200, 30);
  ctx.translate(10, -R + 6); ctx.rotate(p.tilt);
  headSide(ctx, p);
  ctx.restore();
}

/** Yatakta yatan: sadece baş + yastığa uzanan kol; gövdeyi battaniye örter. */
export function drawLying(ctx, x, y, p) {
  ctx.save(); ctx.translate(x, y);
  ctx.rotate(-0.42 + p.tilt);
  ctx.scale(0.95, 0.95);
  headFront(ctx, p);
  ctx.restore();
}

export const POSES = { sit: drawSitting, back: drawBack, side: drawSide, lie: drawLying };
export { R as HEAD_R };
