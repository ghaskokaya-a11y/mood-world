// Yavru köpek: Okyanus Kaçamağı'nda kumsalda yavru kediyle oyuncak balıkla oynar.
// drawKitten ile aynı 6 sn döngüyü kullanır (t % 6), böylece ikisi aynı balığı paylaşır:
//  0–2.2 sn  oyun eğilmesi (önü alçak, kuyruk hızlı sallanır), kediyi izler
//  2.4–3.4   kedi balığa vurur, balık köpeğe doğru seker → köpek sevinçle zıplar, "hav!"
//  3.4–5     balığı koklar (kafa aşağı)
//  5–6       burnuyla balığı kediye geri iter
import { TAU, clamp } from '../engine/util.js';

const INK = '#141225';
const FUR = '#f2d3a2', FUR2 = '#c98a4e', EAR = '#8a5a34', NOSE = '#2a1f2a';

export function drawPuppy(ctx, t, x = 500, y = 1666) {
  const c = t % 6;
  const bow = c < 2.2 ? 1 : c < 2.4 ? 1 - (c - 2.2) / 0.2 : 0;            // oyun eğilmesi
  const jump = c > 2.5 && c < 3.3 ? Math.sin(((c - 2.5) / 0.8) * Math.PI) : 0;
  const sniff = c > 3.4 && c < 5 ? Math.sin(((c - 3.4) / 1.6) * Math.PI) : 0;
  const push = c > 5 ? Math.sin((c - 5) * Math.PI) : 0;
  const wag = Math.sin(t * (bow > 0.5 || jump > 0 ? 22 : 9)) * (0.5 + 0.5 * bow);
  const by = -jump * 46;

  ctx.save();
  // gölge
  ctx.fillStyle = 'rgba(10,8,30,0.28)';
  ctx.beginPath(); ctx.ellipse(x, y + 4, 62 * (1 - jump * 0.3), 11, 0, 0, TAU); ctx.fill();
  ctx.translate(x + push * 18, y + by); ctx.scale(0.7, 0.7); // sağa bakar, küçük
  ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 6;

  // kuyruk (sallanır)
  ctx.save(); ctx.translate(-78, -62 - bow * 26); ctx.rotate(-0.9 + wag * 0.6);
  ctx.fillStyle = FUR; ctx.beginPath(); ctx.ellipse(0, -26, 12, 30, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.restore();
  // arka bacaklar
  ctx.fillStyle = FUR;
  for (const lx of [-62, -40]) { ctx.beginPath(); ctx.ellipse(lx, -16, 15, 24, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
  // gövde (oyun eğilmesinde ön taraf alçalır)
  ctx.save(); ctx.rotate(bow * 0.22 - sniff * 0.08);
  ctx.beginPath(); ctx.ellipse(-8, -52, 74, 40, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.save(); ctx.clip(); ctx.fillStyle = FUR2; ctx.beginPath(); ctx.ellipse(-34, -84, 34, 22, 0, 0, TAU); ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.ellipse(-8, -52, 74, 40, 0, 0, TAU); ctx.stroke();
  // tasma
  ctx.fillStyle = '#e46a5e'; ctx.beginPath(); ctx.ellipse(44, -62, 12, 30, -0.3, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd36b'; ctx.beginPath(); ctx.arc(52, -38, 7, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.restore();
  // ön bacaklar (eğilmede öne uzanır)
  ctx.fillStyle = FUR;
  for (const [lx, k] of [[38, 0], [58, 1]]) {
    ctx.save(); ctx.translate(lx + bow * 16, -22 + bow * 10); ctx.rotate(-bow * 1.1 - k * 0.1);
    ctx.beginPath(); ctx.ellipse(0, 6, 13, 24, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
  }

  // kafa (büyük, yavru oranı); koklarken aşağı eğilir
  const hx = 78 + sniff * 14 + push * 10, hy = -96 + bow * 34 + sniff * 40 + push * 26;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(bow * 0.15 + sniff * 0.35 + push * 0.3 - jump * 0.15);
  // arka kulak
  ctx.fillStyle = EAR; ctx.save(); ctx.translate(-30, -24); ctx.rotate(0.4 + Math.sin(t * 9) * 0.08 * (1 + jump * 3));
  ctx.beginPath(); ctx.ellipse(0, 26, 18, 34, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.fillStyle = FUR; ctx.beginPath(); ctx.ellipse(0, 0, 52, 46, 0, 0, TAU); ctx.fill(); ctx.stroke();
  // ağız bölgesi
  ctx.beginPath(); ctx.ellipse(34, 14, 30, 22, 0, 0, TAU); ctx.fill(); ctx.stroke();
  // burun + dil
  ctx.fillStyle = NOSE; ctx.beginPath(); ctx.ellipse(60, 4, 11, 8, 0, 0, TAU); ctx.fill();
  if (bow > 0.3 || jump > 0) { ctx.fillStyle = '#ff8fa0'; ctx.beginPath(); ctx.ellipse(40, 36 + jump * 4, 9, 13, 0.1, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(56, 14); ctx.quadraticCurveTo(46, 26, 32, 20); ctx.stroke();
  // göz (koklarken kapanır, kırpar)
  const blink = (t + 0.6) % 3.7 < 0.15 || sniff > 0.6;
  ctx.fillStyle = INK;
  if (blink) { ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(12, -8, 8, 0.2, Math.PI - 0.2); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(12, -10, 8, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(15, -13, 3, 0, TAU); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,120,140,0.35)'; ctx.beginPath(); ctx.ellipse(10, 14, 10, 6, 0, 0, TAU); ctx.fill();
  // ön kulak
  ctx.lineWidth = 6; ctx.fillStyle = EAR; ctx.save(); ctx.translate(-14, -30); ctx.rotate(0.2 + Math.sin(t * 9 + 1) * 0.08 * (1 + jump * 3) - jump * 0.6);
  ctx.beginPath(); ctx.ellipse(0, 26, 18, 34, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.restore();
  ctx.restore();

  // "hav!" balonu (balık gelince)
  const ba = clamp((c - 2.5) * 6) * clamp((3.4 - c) * 6);
  if (ba > 0.01) {
    ctx.save(); ctx.globalAlpha = ba;
    ctx.font = '800 30px "Trebuchet MS", "Segoe UI", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(20,18,50,0.6)'; ctx.strokeText('hav!', x + 70, y - 150 + by * 0.7);
    ctx.fillStyle = '#ffffff'; ctx.fillText('hav!', x + 70, y - 150 + by * 0.7);
    ctx.restore();
  }
}
