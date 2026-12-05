// 40 sn tanıtım videosu zaman çizelgesi (konuşma yok; Türkçe altyazı + özgün ortam sesi).
// Hem tarayıcıda (?promo=1, ekran kaydı için) hem Node render'ında aynı kod kullanılır.
import { W, H, clamp, smooth, roundRect } from '../engine/util.js';

export const PROMO_LEN = 40;
export const PROMO = [
  { at: 0, mood: 'dusunce', subs: [[0.6, 4, 'Herkes uyudu.'], [4.2, 8, 'Ama bazı zihinler susmuyor.']] },
  { at: 8, mood: 'uyku', subs: [[8.6, 12, 'Yağmur… saat yine 02:17.'], [12.2, 16, 'Gözlerimi kapatıyorum, olmuyor.']] },
  { at: 16, mood: 'yalnizlik', subs: [[16.6, 20, 'Pencerede İstanbul, içimde sessizlik.'], [20.2, 24, '…sonra yanıma o geldi.']] },
  { at: 24, mood: 'huzur', subs: [[24.6, 28, 'Bir bardak çay.'], [28.2, 32, 'Biraz huzur.']] },
  { at: 32, mood: 'hayal', subs: [[32.4, 35, 'Ve oda gökyüzüne açıldı.']] },
];

export function promoMoodAt(t) { let m = PROMO[0].mood; for (const s of PROMO) if (t >= s.at) m = s.mood; return m; }
export function promoSubtitleAt(t) {
  for (const s of PROMO) for (const [a, b, text] of s.subs) if (t >= a && t < b) return { text, a: clamp((t - a) * 3) * clamp((b - t) * 3) };
  return null;
}

export function drawPromoOverlay(ctx, t) {
  const sub = promoSubtitleAt(t);
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (sub) {
    ctx.globalAlpha = sub.a;
    ctx.font = '700 50px "Trebuchet MS", "Segoe UI", sans-serif';
    const w = ctx.measureText(sub.text).width + 80;
    ctx.fillStyle = 'rgba(8,8,26,0.55)'; roundRect(ctx, W / 2 - w / 2, H - 470, w, 84, 42); ctx.fill();
    ctx.fillStyle = '#fbf8ff'; ctx.fillText(sub.text, W / 2, H - 428);
  }
  // son kart (35–40 sn)
  const k = smooth(clamp((t - 35) / 1.2));
  if (k > 0) {
    ctx.globalAlpha = k * 0.82; ctx.fillStyle = '#0c0a2a'; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = k;
    ctx.fillStyle = '#e9e2ff'; ctx.font = 'italic 600 46px "Trebuchet MS", "Segoe UI", sans-serif';
    ctx.fillText('Herkes uyur, bazı zihinler susmaz.', W / 2, H / 2 - 170);
    const k2 = smooth(clamp((t - 36.2) / 1));
    ctx.globalAlpha = k2;
    ctx.fillStyle = '#f3dfa0'; ctx.font = '900 128px "Trebuchet MS", "Segoe UI", sans-serif';
    ctx.fillText('MOOD WORLD', W / 2, H / 2);
    // hilal
    ctx.beginPath(); ctx.arc(W / 2, H / 2 - 330, 60, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0c0a2a'; ctx.beginPath(); ctx.arc(W / 2 + 26, H / 2 - 344, 54, 0, Math.PI * 2); ctx.fill();
    const k3 = smooth(clamp((t - 37.4) / 1));
    ctx.globalAlpha = k3; ctx.fillStyle = '#ffffff'; ctx.font = '700 54px "Trebuchet MS", "Segoe UI", sans-serif';
    ctx.fillText('Ruh halini sen seç.', W / 2, H / 2 + 140);
    ctx.fillStyle = 'rgba(233,226,255,0.8)'; ctx.font = '600 36px "Trebuchet MS", "Segoe UI", sans-serif';
    ctx.fillText('20 ruh hali. Bir dünya. Kontrol sende.', W / 2, H / 2 + 220);
  }
  ctx.restore();
}

/** Sahneyi promo zamanına göre yönet (her karede çağrılır). */
export function drivePromo(stage, t) {
  const m = promoMoodAt(t);
  if (stage.state.moodId !== m) stage.setMood(m);
  stage.state.ui.show = false;
}
