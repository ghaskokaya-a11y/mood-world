// 30 ruh hali tanımı. İlk 5'i tam sahneli ("complete"), diğer 25'i aynı altyapıyla
// kendi pozu, renk atmosferi, efekti, yüz ifadesi, ortam sesi ve sözüyle çalışır.
import { hexToRgb, smooth, clamp } from '../engine/util.js';

const C = hexToRgb;
const BASE_ENV = {
  wallTop: C('#1a2350'), wallBot: C('#2a2f63'), floor: C('#2c2546'), curtain: C('#355f57'), blanket: C('#2f6d68'),
  tint: C('#0a0f30'), tintA: 0.12, vignette: 0.45, rain: 0.6, wind: 0.2, dawn: 0, dream: 0, lamp: 0.5, moon: 0.3, clockGlow: 0.3, steam: 0.6, snow: 0,
};
const BASE_FACE = { eyeOpen: 1, smile: 0.1, brow: 0, lid: 0, tears: 0, lookX: 0, lookY: 0, tilt: 0, music: 0, breathAmt: 1, mouthOpen: 0 };
const FX_KEYS = ['scribble', 'stars', 'clouds', 'fireflies', 'petals', 'wilted', 'hearts', 'leaves', 'birds', 'breath', 'doodles', 'notes', 'battery', 'sparkle', 'confetti', 'glow', 'shooting', 'sunbeam', 'books', 'vinyl', 'streetLights'];
const BASE_AUDIO = { rain: 0.6, wind: 0.15, ocean: 0, fire: 0, night: 0, clock: 0, purr: 0, city: 0.3, music: 0.35, piano: 0, lofi: 0, water: 0, birds: 0 };
// Her modun kendine özgü ses karışımı (BASE_AUDIO + modun audio alanı + bu tablo)
const AUDIO_MIX = {
  dusunce: { night: 0.3, piano: 0.25 }, uyku: { night: 0.25 }, yalnizlik: { piano: 0.5 },
  huzur: { fire: 0.55, lofi: 0.35, piano: 0.3 }, hayal: { piano: 0.45, ocean: 0.15 },
  kaygi: { wind: 0.2 }, huzun: { piano: 0.55 }, ozlem: { piano: 0.5, night: 0.4, ocean: 0.25 },
  motivasyon: { lofi: 0.6, piano: 0.35 }, yaraticilik: { lofi: 0.55, piano: 0.3 }, odak: { lofi: 0.4 },
  ozsevgi: { piano: 0.4, fire: 0.3 }, ayrilik: { piano: 0.45 }, kabul: { ocean: 0.5, piano: 0.25 },
  tukenmislik: {}, dinginlik: { ocean: 0.45, night: 0.3 }, tekbasina: { fire: 0.5, lofi: 0.3 },
  degisim: { piano: 0.3 }, umut: { ocean: 0.3, piano: 0.45, lofi: 0.2 }, ozgurluk: { ocean: 0.55, piano: 0.35 },
  nostalji: { piano: 0.55, lofi: 0.25 }, sukran: { fire: 0.5, piano: 0.35 }, merak: { night: 0.55, piano: 0.3 },
  cesaret: { wind: 0.45, lofi: 0.4 }, pazar: { piano: 0.5, fire: 0.2 }, uyanis: { lofi: 0.45, piano: 0.2 },
  cosku: { lofi: 0.75, piano: 0.2 }, sinav: { lofi: 0.4, clock: 0.45 }, ilkkar: { wind: 0.35, piano: 0.5 },
  gecegezisi: { ocean: 0.45, night: 0.3 },
};

function mood(def) {
  const fx = Object.fromEntries(FX_KEYS.map((k) => [k, 0]));
  return {
    complete: false, hold: 'none', pose: 'sit',
    cat: { want: 'sleep', x: 690, y: 1300 },
    ...def,
    env: { ...BASE_ENV, ...Object.fromEntries(Object.entries(def.env || {}).map(([k, v]) => [k, typeof v === 'string' ? C(v) : v])) },
    face: { ...BASE_FACE, ...(def.face || {}) },
    fx: { ...fx, ...(def.fx || {}) },
    audio: { ...BASE_AUDIO, ...(def.audio || {}), ...(AUDIO_MIX[def.id] || {}) },
  };
}

/* animate(p, lt, ctx) — mod başladığından beri geçen süre lt (sn); p karakter parametreleri,
   ctx.env sahne değerleri. Döngüsel, kesintisiz hareketler burada üretilir. */

export const MOODS = [
  mood({
    id: 'dusunce', num: 1, complete: true, pose: 'lie',
    name: { tr: 'Fazla Düşünmek', en: 'Overthinking' },
    quote: { tr: 'Düşünceler bulut gibi; gelir, geçer. Sen buradasın, derin bir nefes al.', en: "Thoughts are like clouds; they come and go. You're here, take a deep breath." },
    env: { wallTop: '#141c46', wallBot: '#202a5e', tint: '#06092a', tintA: 0.2, vignette: 0.6, rain: 0.4, lamp: 0.15, clockGlow: 0.6 },
    face: { eyeOpen: 0.9, lid: 0.45, smile: -0.25, brow: 0.4 },
    fx: { scribble: 1 },
    audio: { rain: 0.4, clock: 0.35, music: 0.25 },
    animate(p, lt) {
      p.lookX = Math.sin(lt * 0.35) * 0.8; p.lookY = -0.5 + Math.sin(lt * 0.23) * 0.3;
      p.tilt = Math.sin(lt * 0.2) * 0.04;
      p.scribbleSpeed = 1 + 0.5 * Math.sin(lt * 0.15);
    },
  }),
  mood({
    id: 'uyku', num: 2, complete: true, pose: 'lie',
    name: { tr: 'Uykusuzluk', en: 'Insomnia' },
    quote: { tr: 'Gözlerimi kapatıyorum… saat yine 02:17.', en: 'I close my eyes… and it is 02:17 again.' },
    env: { wallTop: '#101640', wallBot: '#1a2152', tintA: 0.22, vignette: 0.55, rain: 0.7, lamp: 0, clockGlow: 1 },
    face: { eyeOpen: 1, lid: 0.25, smile: -0.15 },
    audio: { rain: 0.7, clock: 0.6, music: 0.15 },
    animate(p, lt, ctx) {
      // 12 sn döngü: dön → saate bak → gözleri kapatmaya çalış → tekrar aç
      const c = lt % 12;
      p.toss = c < 1.6 ? Math.sin((c / 1.6) * Math.PI) : 0;
      p.tilt = (Math.floor(lt / 12) % 2 ? 0.18 : -0.05) + p.toss * 0.25;
      if (c > 2 && c < 5) { p.lookX = 1; p.lookY = -0.4; ctx.env.clockGlow = 1.3; }
      else { p.lookX = 0; p.lookY = 0; }
      if (c > 5.5 && c < 10) p.eyeOpen = clamp(1 - smooth((c - 5.5) / 2.5)) * 0.9 + 0.05;
      if (c > 10 && c < 10.6) p.eyeOpen = 1;
    },
  }),
  mood({
    id: 'yalnizlik', num: 3, complete: true, pose: 'back',
    name: { tr: 'Yalnızlık', en: 'Loneliness' },
    quote: { tr: 'Şehir bu kadar kalabalıkken neden bu kadar sessiz?', en: 'Why is the city so quiet when it is this crowded?' },
    env: { wallTop: '#1b2550', wallBot: '#283567', curtain: '#2f5450', tint: '#16264a', tintA: 0.18, rain: 1, wind: 0.5, lamp: 0.2, moon: 0.5 },
    face: { tilt: 0 },
    cat: { want: 'sit', x: 600, y: 1310, from: { x: 1000, y: 1700 } },
    audio: { rain: 1, wind: 0.3, city: 0.55, music: 0.3 },
    animate(p, lt) { p.tilt = Math.sin(lt * 0.25) * 0.08 + (lt > 8 ? 0.12 * smooth((lt - 8) / 2) : 0); },
  }),
  mood({
    id: 'huzur', num: 4, complete: true, pose: 'sit', hold: 'tea',
    name: { tr: 'Huzur', en: 'Peace' },
    quote: { tr: 'Bir bardak çay, mırlayan bir kedi. Yeter.', en: 'A glass of tea, a purring cat. Enough.' },
    env: { wallTop: '#2a2350', wallBot: '#4a3a62', floor: '#3a2d4a', blanket: '#3d7a68', tint: '#ff9a50', tintA: 0.08, vignette: 0.3, rain: 0.25, lamp: 1, steam: 1 },
    face: { eyeOpen: 0.9, smile: 0.7, lid: 0.15 },
    cat: { want: 'sit', x: 720, y: 1330, purr: 1 },
    fx: { fireflies: 0.25 },
    audio: { rain: 0.25, purr: 0.6, music: 0.45, city: 0.15 },
    animate(p, lt) {
      // 9 sn döngü: çayı yudumla, gözleri kapat, gülümse
      const c = lt % 9;
      p.sip = c > 3 && c < 5.5 ? Math.sin(((c - 3) / 2.5) * Math.PI) : 0;
      if (p.sip > 0.6) p.eyeOpen = 0.05;
      p.tilt = Math.sin(lt * 0.4) * 0.05;
    },
  }),
  mood({
    id: 'hayal', num: 5, complete: true, pose: 'sit',
    name: { tr: 'Hayal Kurmak', en: 'Daydreaming' },
    quote: { tr: 'Gözlerimi kapattım, oda gökyüzüne açıldı.', en: 'I closed my eyes and the room opened into the sky.' },
    env: { tint: '#ff7fd0', tintA: 0.06, vignette: 0.25, rain: 0, dream: 1, lamp: 0.3, moon: 0.8 },
    face: { eyeOpen: 0.05, smile: 0.8, lookY: -0.5, music: 0.6 },
    fx: { notes: 0.6 },
    audio: { rain: 0, city: 0, music: 0.7, wind: 0.1 },
    animate(p, lt) { p.tilt = Math.sin(lt * 0.5) * 0.1; p.float = Math.sin(lt * 0.8) * 16; },
  }),

  // ---- 6–20: aynı altyapı, ayrı animasyon/atmosfer ----
  mood({ id: 'kaygi', num: 6, pose: 'sit', hold: 'self', name: { tr: 'Kaygı', en: 'Anxiety' },
    quote: { tr: 'Kalbim hızlı; bir nefes, sonra bir nefes daha.', en: 'My heart is racing; one breath, then another.' },
    env: { wallTop: '#1a1640', tint: '#3a0a40', tintA: 0.18, vignette: 0.7, rain: 0.5 },
    face: { eyeOpen: 1, brow: 0.7, smile: -0.3 }, fx: { scribble: 0.45, breath: 0.6 }, audio: { clock: 0.5, music: 0.2 },
    animate(p, lt, ctx) { p.lookX = Math.sin(lt * 1.7) * 0.6; ctx.env.vignette = 0.55 + 0.15 * Math.abs(Math.sin(lt * 3.2)); p.scribbleSpeed = 2; } }),
  mood({ id: 'huzun', num: 7, pose: 'back', name: { tr: 'Hüzün', en: 'Sorrow' },
    quote: { tr: 'Yağmur cama değil, sanki içime yağıyor.', en: 'The rain falls not on the glass but inside me.' },
    env: { wallTop: '#1a2140', wallBot: '#262c4a', tint: '#30384a', tintA: 0.25, rain: 1, lamp: 0.1 },
    face: { tears: 1 }, cat: { want: 'sit', x: 600, y: 1310 }, audio: { rain: 1, music: 0.3, city: 0.3 },
    animate(p, lt) { p.tilt = 0.15 + Math.sin(lt * 0.3) * 0.05; } }),
  mood({ id: 'ozlem', num: 8, pose: 'back', name: { tr: 'Özlem', en: 'Longing' },
    quote: { tr: 'Aynı aya bakıyoruz, değil mi?', en: 'We are looking at the same moon, right?' },
    env: { rain: 0.2, moon: 1, tint: '#1a2a5a', tintA: 0.15 }, fx: { fireflies: 0.5 }, audio: { rain: 0.2, wind: 0.3, music: 0.45 },
    animate(p, lt) { p.tilt = -0.12 + Math.sin(lt * 0.3) * 0.05; } }),
  mood({ id: 'motivasyon', num: 9, pose: 'sit', hold: 'coffee', name: { tr: 'Motivasyon', en: 'Motivation' },
    quote: { tr: 'Küçük bir adım da adımdır. Sabah geliyor.', en: 'A small step is still a step. Morning is coming.' },
    env: { dawn: 0.85, rain: 0, wallTop: '#4a4a8a', wallBot: '#a08aa8', floor: '#5a4a62', tint: '#ffb070', tintA: 0.12, vignette: 0.15, lamp: 0.2 },
    face: { smile: 0.8 }, fx: { sparkle: 0.7, birds: 0.6 }, cat: { want: 'sit', x: 760, y: 1330 }, audio: { rain: 0, city: 0.4, music: 0.6 },
    animate(p, lt) { const c = lt % 7; p.sip = c > 4 && c < 6 ? Math.sin(((c - 4) / 2) * Math.PI) : 0; } }),
  mood({ id: 'yaraticilik', num: 10, pose: 'sit', hold: 'write', name: { tr: 'Yaratıcılık', en: 'Creativity' },
    quote: { tr: 'Gece yarısı fikirleri hiç uyumaz.', en: 'Midnight ideas never sleep.' },
    env: { lamp: 1, tint: '#7a50ff', tintA: 0.06, rain: 0.3 }, face: { smile: 0.5, lookY: 0.8, music: 0.6 },
    fx: { doodles: 1, notes: 0.4 }, audio: { music: 0.6, rain: 0.3 } }),
  mood({ id: 'odak', num: 11, pose: 'sit', hold: 'write', name: { tr: 'Odaklanmak', en: 'Focus' },
    quote: { tr: 'Telefon sessizde. Sadece ben ve bu sayfa.', en: 'Phone on silent. Just me and this page.' },
    env: { lamp: 1, vignette: 0.75, rain: 0.4, tintA: 0.1 }, face: { lookY: 0.9, eyeOpen: 0.85, music: 0.9 },
    audio: { rain: 0.4, music: 0.3, clock: 0.2 } }),
  mood({ id: 'ozsevgi', num: 12, pose: 'sit', hold: 'self', name: { tr: 'Kendini Sevmek', en: 'Self-Love' },
    quote: { tr: 'Bugün kendime biraz daha nazik davranacağım.', en: 'Today I will be a little kinder to myself.' },
    env: { tint: '#ff7fb0', tintA: 0.1, lamp: 0.8, rain: 0.1 }, face: { smile: 0.9, eyeOpen: 0.05, blushBoost: 1 },
    fx: { hearts: 0.8 }, cat: { want: 'sit', x: 720, y: 1330, purr: 1 }, audio: { purr: 0.5, music: 0.55, rain: 0.1 } }),
  mood({ id: 'ayrilik', num: 13, pose: 'back', name: { tr: 'Ayrılık', en: 'Parting' },
    quote: { tr: 'Bazı vedalar sessiz olur; kapı bile çarpmaz.', en: 'Some goodbyes are silent; not even a door slams.' },
    env: { rain: 0.8, tint: '#3a3050', tintA: 0.22, lamp: 0.1 }, face: { tears: 0.6 }, fx: { wilted: 0.7 },
    audio: { rain: 0.8, wind: 0.3, music: 0.3 } }),
  mood({ id: 'kabul', num: 14, pose: 'sit', name: { tr: 'Kabullenmek', en: 'Acceptance' },
    quote: { tr: 'Olan oldu. Şimdi sadece nefes alıyorum.', en: 'What happened, happened. Now I just breathe.' },
    env: { rain: 0.3, tint: '#5070a0', tintA: 0.1, lamp: 0.5 }, face: { eyeOpen: 0.05, smile: 0.35 }, fx: { breath: 0.9 },
    audio: { rain: 0.3, music: 0.4 } }),
  mood({ id: 'tukenmislik', num: 15, pose: 'lie', name: { tr: 'Tükenmişlik', en: 'Burnout' },
    quote: { tr: 'Bugün hiçbir şey yapmamak da bir şey.', en: 'Doing nothing today is also something.' },
    env: { wallTop: '#151530', wallBot: '#1d1d3a', tint: '#202030', tintA: 0.3, vignette: 0.7, lamp: 0, rain: 0.5 },
    face: { eyeOpen: 0.7, lid: 0.6, smile: -0.2 }, fx: { battery: 1 }, cat: { want: 'sleep', x: 600, y: 1290 },
    audio: { rain: 0.5, music: 0.15, clock: 0.2 } }),
  mood({ id: 'dinginlik', num: 16, pose: 'sit', name: { tr: 'İçsel Dinginlik', en: 'Inner Calm' },
    quote: { tr: 'Dışarıda fırtına olabilir; içim sakin.', en: 'There may be a storm outside; inside me it is calm.' },
    env: { rain: 0.6, tint: '#40a090', tintA: 0.08, lamp: 0.6 }, face: { eyeOpen: 0.05, smile: 0.5 }, fx: { breath: 0.6, fireflies: 0.6 },
    cat: { want: 'sleep', x: 700, y: 1300 }, audio: { rain: 0.6, purr: 0.2, music: 0.5 } }),
  mood({ id: 'tekbasina', num: 17, pose: 'sit', hold: 'tea', name: { tr: 'Tek Başına Yaşam', en: 'Living Alone' },
    quote: { tr: 'Küçük ev, sıcak çay, bir kedi: kendi dünyam.', en: 'Small home, warm tea, a cat: my own world.' },
    env: { lamp: 1, tint: '#ffa060', tintA: 0.07, rain: 0.4, steam: 1 }, face: { smile: 0.5 }, cat: { want: 'sit', x: 720, y: 1330 },
    audio: { rain: 0.4, purr: 0.3, music: 0.45, city: 0.3 },
    animate(p, lt) { const c = lt % 10; p.sip = c > 6 && c < 8 ? Math.sin(((c - 6) / 2) * Math.PI) : 0; } }),
  mood({ id: 'degisim', num: 18, pose: 'back', name: { tr: 'Değişim', en: 'Change' },
    quote: { tr: 'Gece bitiyor. Ben de biraz değişiyorum.', en: 'The night is ending. I am changing a little too.' },
    env: { rain: 0.1, wind: 0.6, tintA: 0.08 }, fx: { leaves: 0.7 }, audio: { wind: 0.5, music: 0.5, rain: 0.1 },
    animate(p, lt, ctx) { ctx.env.dawn = 0.5 + 0.45 * Math.sin(lt * 0.12 - 1.2); } }),
  mood({ id: 'umut', num: 19, pose: 'back', name: { tr: 'Umut', en: 'Hope' },
    quote: { tr: 'Güneş Boğaz’dan doğarken her şey yeniden başlar.', en: 'As the sun rises over the Bosphorus, everything begins again.' },
    env: { dawn: 1, rain: 0, wallTop: '#5a5a9a', wallBot: '#b896a8', floor: '#5a4a62', tint: '#ffc080', tintA: 0.14, vignette: 0.15, lamp: 0 },
    fx: { birds: 1, sparkle: 0.5 }, cat: { want: 'sit', x: 600, y: 1310 }, audio: { rain: 0, city: 0.4, wind: 0.2, music: 0.6 } }),
  mood({ id: 'ozgurluk', num: 20, pose: 'sit', name: { tr: 'Özgürlük', en: 'Freedom' },
    quote: { tr: 'Duvarlar silindi; sadece rüzgâr ve ben.', en: 'The walls faded away; just the wind and me.' },
    env: { dream: 0.85, dawn: 0.6, rain: 0, wind: 1, tint: '#80c0ff', tintA: 0.08, vignette: 0.1 },
    face: { smile: 0.9, eyeOpen: 0.05, music: 0.4 }, fx: { birds: 1, clouds: 0.8 }, audio: { wind: 0.6, music: 0.6, rain: 0, city: 0 },
    animate(p, lt) { p.float = Math.sin(lt * 0.9) * 22 - 20; p.tilt = Math.sin(lt * 0.6) * 0.12; } }),

  // ---- 21–30: Aralık 2026 eklemesi ----
  mood({ id: 'nostalji', num: 21, pose: 'sit', hold: 'tea', name: { tr: 'Nostalji', en: 'Nostalgia' },
    quote: { tr: 'Eski bir plak, solmuş fotoğraflar; hepsi hâlâ sıcak.', en: 'An old record, faded photos; all still warm.' },
    env: { tint: '#c08a50', tintA: 0.2, vignette: 0.5, rain: 0.3, lamp: 0.8, steam: 0.8 },
    face: { smile: 0.45, eyeOpen: 0.6, lookX: 0.6 }, fx: { vinyl: 1 }, audio: { rain: 0.3, music: 0.35, city: 0.15 },
    animate(p, lt) { const c = lt % 11; p.sip = c > 7 && c < 9 ? Math.sin(((c - 7) / 2) * Math.PI) : 0; p.tilt = Math.sin(lt * 0.3) * 0.06; } }),
  mood({ id: 'sukran', num: 22, pose: 'sit', hold: 'self', name: { tr: 'Şükran', en: 'Gratitude' },
    quote: { tr: 'Bu gece burada olduğun için teşekkür ederim.', en: 'Thank you for being here tonight.' },
    env: { tint: '#ffb070', tintA: 0.1, vignette: 0.3, rain: 0.2, lamp: 1 },
    face: { smile: 0.9, eyeOpen: 0.05, blushBoost: 0.6 }, fx: { glow: 1, fireflies: 0.3 }, cat: { want: 'sit', x: 720, y: 1330, purr: 1 },
    audio: { rain: 0.2, purr: 0.4, music: 0.5, city: 0.1 } }),
  mood({ id: 'merak', num: 23, pose: 'back', name: { tr: 'Merak', en: 'Curiosity' },
    quote: { tr: 'Gökyüzünde kaç yıldız var? Bu gece saymaya başladım.', en: 'How many stars are up there? Tonight I started counting.' },
    env: { rain: 0, moon: 0.9, tint: '#2a3a80', tintA: 0.12, lamp: 0.1 },
    fx: { shooting: 1, stars: 0.8 }, cat: { want: 'sit', x: 600, y: 1310 }, audio: { rain: 0, city: 0.2, music: 0.4 },
    animate(p, lt) { p.tilt = -0.1 + Math.sin(lt * 0.7) * 0.08; } }),
  mood({ id: 'cesaret', num: 24, pose: 'back', name: { tr: 'Cesaret', en: 'Courage' },
    quote: { tr: 'Korksam da pencereyi açıyorum. Rüzgâr yeni bir gün getiriyor.', en: 'Even afraid, I open the window. The wind brings a new day.' },
    env: { dawn: 0.6, rain: 0, wind: 1, tint: '#ffa070', tintA: 0.08, vignette: 0.25, lamp: 0 },
    fx: { sunbeam: 0.6, leaves: 0.4 }, audio: { rain: 0, city: 0.35, music: 0.5 },
    animate(p, lt) { p.tilt = Math.sin(lt * 0.4) * 0.05; } }),
  mood({ id: 'pazar', num: 25, pose: 'sit', hold: 'book', name: { tr: 'Yağmurlu Pazar', en: 'Rainy Sunday' },
    quote: { tr: 'Acele yok. Bir battaniye, bir kitap, bir de yağmur.', en: 'No rush. A blanket, a book, and the rain.' },
    env: { rain: 1, lamp: 0.9, tint: '#ffb080', tintA: 0.06, vignette: 0.35 },
    face: { lookY: 0.85, smile: 0.4, eyeOpen: 0.8 }, cat: { want: 'sleep', x: 700, y: 1300 },
    audio: { rain: 0.9, purr: 0.2, music: 0.3, city: 0.15 } }),
  mood({ id: 'uyanis', num: 26, pose: 'sit', hold: 'coffee', name: { tr: 'Uyanış', en: 'Awakening' },
    quote: { tr: 'Güneş odaya giriyor; ilk yudum, ilk ışık.', en: 'The sun enters the room; first sip, first light.' },
    env: { dawn: 1, rain: 0, wallTop: '#5a5a9a', wallBot: '#c0a0a8', floor: '#5a4a62', tint: '#ffc080', tintA: 0.12, vignette: 0.12, lamp: 0, steam: 1 },
    face: { smile: 0.6, eyeOpen: 0.7 }, fx: { sunbeam: 1, birds: 0.5 }, cat: { want: 'sit', x: 760, y: 1330 },
    audio: { rain: 0, city: 0.5, music: 0.45 },
    animate(p, lt) { const c = lt % 8; p.sip = c > 3 && c < 5 ? Math.sin(((c - 3) / 2) * Math.PI) : 0; if (lt < 3) p.eyeOpen = 0.2 + lt * 0.17; } }),
  mood({ id: 'cosku', num: 27, pose: 'sit', hold: 'wave', name: { tr: 'Coşku', en: 'Joy' },
    quote: { tr: 'Bazen sebepsiz mutluluk da gelir. Bu gece onlardan.', en: 'Sometimes happiness comes for no reason. Tonight is one of those.' },
    env: { rain: 0, tint: '#ff80c0', tintA: 0.08, vignette: 0.15, lamp: 1 },
    face: { smile: 1, eyeOpen: 1, music: 1 }, fx: { confetti: 1, notes: 0.8, sparkle: 0.4 }, cat: { want: 'sit', x: 720, y: 1330, purr: 1 },
    audio: { rain: 0, city: 0.2, music: 0.4 },
    animate(p, lt) { p.tilt = Math.sin(lt * 3.8) * 0.12; p.float = -Math.abs(Math.sin(lt * 3.8)) * 14; } }),
  mood({ id: 'sinav', num: 28, pose: 'sit', hold: 'write', name: { tr: 'Sınav Gecesi', en: 'Exam Night' },
    quote: { tr: 'Bir konu daha, bir kahve daha. Yarın her şey yoluna girecek.', en: 'One more topic, one more coffee. Tomorrow it will be fine.' },
    env: { lamp: 1, vignette: 0.65, rain: 0.35, clockGlow: 0.9, tintA: 0.1 },
    face: { lookY: 0.9, eyeOpen: 0.85, brow: 0.3, music: 0.7 }, fx: { books: 1 },
    audio: { rain: 0.35, music: 0.25, city: 0.2 },
    animate(p, lt, ctx) { const c = lt % 14; if (c > 10 && c < 12) { p.lookX = 1; p.lookY = -0.3; ctx.env.clockGlow = 1.3; } } }),
  mood({ id: 'ilkkar', num: 29, pose: 'back', name: { tr: 'İlk Kar', en: 'First Snow' },
    quote: { tr: 'Şehir sessizleşti. İlk kar camda eriyor.', en: 'The city went quiet. The first snow melts on the glass.' },
    env: { rain: 0, snow: 1, wind: 0.3, tint: '#a0c0ff', tintA: 0.1, wallTop: '#1e2a58', wallBot: '#2c3a6e', lamp: 0.4, moon: 0.4 },
    fx: { fireflies: 0.15 }, cat: { want: 'sit', x: 600, y: 1310 }, audio: { rain: 0, city: 0.1, music: 0.4 },
    animate(p, lt) { p.tilt = Math.sin(lt * 0.3) * 0.06 + 0.04; } }),
  mood({ id: 'gecegezisi', num: 30, pose: 'back', name: { tr: 'Gece Yürüyüşü', en: 'Night Walk' },
    quote: { tr: 'Sokak lambaları, martılar, deniz kokusu. Aklım dışarıda yürüyor.', en: 'Streetlights, gulls, the smell of the sea. My mind is out walking.' },
    env: { rain: 0.2, moon: 0.7, tint: '#203a60', tintA: 0.12, lamp: 0.2 },
    fx: { streetLights: 1, birds: 0.5 }, audio: { rain: 0.2, city: 0.45, music: 0.35 },
    animate(p, lt) { p.tilt = Math.sin(lt * 0.25) * 0.1; } }),
];

// ---- ☀️ ÖĞLEN YAYINI (DAY MODE): 5 gündüz modu, her biri kendi sahnesiyle (src/scenes/day.js) ----
// Gece modlarından ayrı listededir: MOODS (30 gece modu) değişmez, gece yayını aynen çalışır.
const DAY_ENV = { rain: 0, snow: 0, lamp: 0, moon: 0, dream: 0, dawn: 0, clockGlow: 0, steam: 1, tintA: 0.05, vignette: 0.12 };
const DAY_AUDIO = { rain: 0, wind: 0, ocean: 0, fire: 0, night: 0, clock: 0, purr: 0, city: 0, music: 0, piano: 0, lofi: 0, water: 0, birds: 0 };
const dayMood = (d) => { const m = mood({ ...d, env: { ...DAY_ENV, ...d.env } }); m.audio = { ...DAY_AUDIO, ...d.audio }; m.day = true; m.scene = d.id; return m; };
export const DAY_MOOD_LIST = [
  dayMood({
    id: 'kafe', num: 31, complete: true, pose: 'sit', hold: 'coffee',
    name: { tr: 'Kahve Molası', en: 'Coffee Break' },
    quote: { tr: 'Güneş masada, kahve sıcak. Biraz mola, sonra devam.', en: 'Sun on the table, coffee is warm. A little break, then on we go.' },
    env: { tint: '#ffb060', tintA: 0.06 },
    face: { eyeOpen: 0.85, smile: 0.7, lid: 0.1 },
    cat: { want: 'sit', x: 730, y: 1330, purr: 1 },
    fx: { sunbeam: 0.5 },
    audio: { lofi: 0.72, piano: 0.36, music: 0.3, city: 0.08, purr: 0.18, _key: 0 }, // F majör renk, sıcak lo-fi
    animate(p, lt) { const c = lt % 8; p.sip = c > 3 && c < 5.2 ? Math.sin(((c - 3) / 2.2) * Math.PI) : 0; if (p.sip > 0.6) p.eyeOpen = 0.05; p.tilt = Math.sin(lt * 0.9) * 0.04; p.lookX = c > 6 ? -0.6 : 0; },
  }),
  dayMood({
    id: 'okyanus', num: 32, complete: true, pose: 'sit',
    name: { tr: 'Okyanus Kaçamağı', en: 'Ocean Escape' },
    quote: { tr: 'Dalga gelir, dalga gider. Nefesin de onlarla birlikte.', en: 'A wave comes, a wave goes. Your breath goes with them.' },
    env: { tint: '#60c0ff', tintA: 0.04, wind: 0.6 },
    face: { eyeOpen: 0.6, smile: 0.6, lookX: -0.4, lookY: -0.2 },
    cat: { want: 'sleep', x: 700, y: 1300 },
    fx: { birds: 0.8 },
    audio: { music: 0.65, piano: 0.32, ocean: 0.16, wind: 0.07, birds: 0.08, _key: -2 }, // daha derin ton; dalga arkada, müzik önde
    animate(p, lt) { const c = lt % 10; p.tilt = Math.sin(lt * 0.35) * 0.06; if (c > 6 && c < 9) { p.eyeOpen = 0.05; p.smile = 0.8; } },
  }),
  dayMood({
    id: 'zen', num: 33, complete: true, pose: 'sit',
    name: { tr: 'Zen Bahçesi', en: 'Zen Garden' },
    quote: { tr: 'Su akıyor, kelebek konuyor. Acele eden hiçbir şey yok.', en: 'Water flows, a butterfly lands. Nothing here is in a hurry.' },
    env: { tint: '#a0e0b0', tintA: 0.04 },
    face: { eyeOpen: 0.05, smile: 0.5, breathAmt: 1.4 },
    cat: { want: 'sleep', x: 690, y: 1300 },
    fx: { petals: 0.45, breath: 0.35 },
    audio: { music: 0.6, piano: 0.35, water: 0.26, birds: 0.16, wind: 0.04, _key: 2 }, // açık, ferah ton; su sesi yumuşak
    animate(p, lt) { p.tilt = Math.sin(lt * 0.25) * 0.03; },
  }),
  dayMood({
    id: 'calisma', num: 34, complete: true, pose: 'sit', hold: 'write',
    name: { tr: 'Odak Odası', en: 'Focus Room' },
    quote: { tr: 'Tek bir iş, tek bir adım. Telefon biraz beklesin.', en: 'One task, one step. The phone can wait a little.' },
    env: { tint: '#c0d8ff', tintA: 0.04 },
    face: { eyeOpen: 0.85, lookY: 0.8, smile: 0.25, music: 0.5 },
    cat: { want: 'sleep', x: 700, y: 1300 },
    audio: { piano: 0.72, music: 0.42, lofi: 0.2, city: 0.08, _key: -3 }, // sakin piyano + çok hafif ritim (odak için tempo sabit)
    animate(p, lt) { const c = lt % 14; if (c > 10 && c < 12) { p.lookY = -0.2; p.lookX = 0.7; p.smile = 0.5; } p.tilt = Math.sin(lt * 0.3) * 0.03; },
  }),
  dayMood({
    id: 'bulut', num: 35, complete: true, pose: 'sit',
    name: { tr: 'Bulut Rüyası', en: 'Cloud Dream' },
    quote: { tr: 'Gökyüzü pastel, bulutlar yavaş. Hafifle.', en: 'The sky is pastel, the clouds are slow. Feel lighter.' },
    env: { tint: '#ffb0e0', tintA: 0.05 },
    face: { eyeOpen: 0.05, smile: 0.85, lookY: -0.5, music: 0.7 },
    cat: { want: 'sleep', x: 700, y: 1300 },
    fx: { sparkle: 0.35 },
    audio: { music: 0.8, piano: 0.3, wind: 0.06, _key: 3 }, // parlak, yumuşak ambient
    animate(p, lt) { p.tilt = Math.sin(lt * 0.45) * 0.08; p.float = Math.sin(lt * 0.7) * 14 - 6; },
  }),
];
// Öğlen yayınında gösterilen sıra (ekrandaki 1–5)
export const DAY_MOODS = DAY_MOOD_LIST.map((m) => m.id);
export const isDayMood = (id) => DAY_MOODS.includes(id);
/** Bir modun ait olduğu yayın listesi: gündüz modu → DAY_MOODS, değilse gece listesi. */
export const setOf = (id) => (isDayMood(id) ? DAY_MOODS : SHOW_MOODS);
export const ALL_MOODS = [...MOODS, ...DAY_MOOD_LIST];

/** Türkiye saati (Europe/Istanbul, UTC+3, yaz saati yok). Cihazın saat dilimi ne olursa olsun. */
export function turkeyHour(now = new Date()) {
  const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Istanbul', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now);
  const h = Number(p.find((x) => x.type === 'hour').value), m = Number(p.find((x) => x.type === 'minute').value);
  return h + m / 60;
}
/** 12.00–17.00 arası gündüz (öğlen yayını), geri kalanı gece. */
export const periodAt = (now = new Date()) => { const h = turkeyHour(now); return h >= 12 && h < 17 ? 'day' : 'night'; };

export const MOOD_BY_ID = Object.fromEntries(ALL_MOODS.map((m) => [m.id, m]));
export const CORE_MOODS = MOODS.filter((m) => m.complete).map((m) => m.id);
// Yayında gösterilen kısa liste (sırası = ekrandaki 1–5 numarası). Diğer 25 mod kodda durur, panelden açılabilir.
export const SHOW_MOODS = ['dusunce', 'huzur', 'hayal', 'cosku', 'ilkkar'];
// Yayındaki modlarda üstteki söz 30 sn'de bir yumuşakça değişir (ilk cümle modun kendi sözü).
export const MOOD_LINES = {
  dusunce: {
    tr: ['Düşünceler bulut gibi; gelir, geçer. Sen buradasın, derin bir nefes al.', 'Her şeyi bu gece çözmek zorunda değilsin.', 'Omuzlarını bırak. Nefes al, yavaşça ver.', 'Yarın yeni bir sayfa. Bu gece sadece dinlen.'],
    en: ["Thoughts are like clouds; they come and go. You're here, take a deep breath.", "You don't have to solve everything tonight.", 'Let your shoulders drop. Breathe in, slowly out.', 'Tomorrow is a new page. Tonight, just rest.'],
  },
  huzur: {
    tr: ['Bir bardak çay, mırlayan bir kedi. Yeter.', 'Acele yok. Bu an sadece senin.', 'Sessizlik de bir dost olabilir.', 'Küçük şeyler, büyük huzur.'],
    en: ['A glass of tea, a purring cat. Enough.', 'No rush. This moment is yours.', 'Silence can be a friend too.', 'Small things, big calm.'],
  },
  hayal: {
    tr: ['Gözlerimi kapattım, oda gökyüzüne açıldı.', 'Hayal kurmak da bir dinlenme biçimi.', 'Bir yıldız seç, ona bir dilek fısılda.', 'Bu gece aklın istediği yere uçabilir.'],
    en: ['I closed my eyes and the room opened into the sky.', 'Daydreaming is a kind of rest too.', 'Pick a star and whisper a wish.', 'Tonight your mind can fly anywhere.'],
  },
  cosku: {
    tr: ['Bazen sebepsiz mutluluk da gelir. Bu gece onlardan.', 'Gülümse; burada olman güzel.', 'Küçük bir sevinç bütün odayı ısıtır.', 'Bu enerjiyi birlikte paylaşalım.'],
    en: ['Sometimes happiness comes for no reason. Tonight is one of those.', "Smile; it's nice that you're here.", 'A small joy warms the whole room.', "Let's share this energy together."],
  },
  kafe: {
    tr: ['Güneş masada, kahve sıcak. Biraz mola, sonra devam.', 'Bir yudum, bir nefes. İş biraz bekleyebilir.', 'Molalar da üretkenliğin parçası.', 'Ekrandan kısa bir an uzaklaş, pencereye bak.'],
    en: ['Sun on the table, coffee is warm. A little break, then on we go.', 'One sip, one breath. Work can wait a moment.', 'Breaks are part of getting things done.', 'Look away from the screen for a moment, out the window.'],
  },
  okyanus: {
    tr: ['Dalga gelir, dalga gider. Nefesin de onlarla birlikte.', 'Ufka bak; gözlerin de dinlensin.', 'Dört sayıda nefes al, altı sayıda ver.', 'Deniz acele etmez, sen de etme.'],
    en: ['A wave comes, a wave goes. Your breath goes with them.', 'Look at the horizon; let your eyes rest too.', 'Breathe in for four, out for six.', "The sea doesn't hurry, neither should you."],
  },
  zen: {
    tr: ['Su akıyor, kelebek konuyor. Acele eden hiçbir şey yok.', 'Omuzlarını bırak, çeneni gevşet.', 'Şu an duyduğun üç sesi say.', 'Küçük bir mola, büyük bir ferahlık.'],
    en: ['Water flows, a butterfly lands. Nothing here is in a hurry.', 'Drop your shoulders, relax your jaw.', 'Count three sounds you can hear right now.', 'A small pause, a big relief.'],
  },
  calisma: {
    tr: ['Tek bir iş, tek bir adım. Telefon biraz beklesin.', '25 dakika odak, 5 dakika mola.', 'Mükemmel değil, sadece başla.', 'Su içmeyi unutma.'],
    en: ['One task, one step. The phone can wait a little.', '25 minutes of focus, 5 minutes of rest.', 'Not perfect, just start.', "Don't forget to drink some water."],
  },
  bulut: {
    tr: ['Gökyüzü pastel, bulutlar yavaş. Hafifle.', 'Düşünceler bulut gibi; gelir ve geçer.', 'Bir buluta bir endişeni bırak, uçup gitsin.', 'Öğleden sonra da hayal kurmaya izin var.'],
    en: ['The sky is pastel, the clouds are slow. Feel lighter.', 'Thoughts are like clouds; they come and go.', 'Leave one worry on a cloud and let it drift away.', 'Daydreaming is allowed in the afternoon too.'],
  },
  ilkkar: {
    tr: ['Şehir sessizleşti. İlk kar camda eriyor.', 'Kar tanesi gibi yavaşla; hiçbir yere yetişmen gerekmiyor.', 'Dışarısı soğuk, içerisi sıcak.', 'Her kar tanesi bir kez düşer; bu an da öyle.'],
    en: ['The city went quiet. The first snow melts on the glass.', "Slow down like a snowflake; there's nowhere you need to be.", "It's cold outside, warm inside.", 'Each snowflake falls once; so does this moment.'],
  },
};
export const showNum = (id) => setOf(id).indexOf(id) + 1; // 0 = listede değil
export { FX_KEYS };
