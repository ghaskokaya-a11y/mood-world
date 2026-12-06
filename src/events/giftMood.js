// Hediyelerin o anki moda uyması: renk paleti, teşekkür cümlesi ve karakter/kedi tepkisi.
// 30 mod 6 duygu grubuna ayrılır. Kurallar (docs/BILIMSEL_RAPOR.md):
//  - Her hediye aynı sıcaklıkta karşılanır; pahalı hediyeye daha büyük tepki YOK.
//  - Rastgelelik yok: cümle sırayla seçilir (aynı hediye sırası → aynı sonuç).
//  - Sayaç, sıralama, "daha fazla gönder" çağrısı yok.

export const MOOD_GROUP = {
  // sakin: dinlendirici, yavaş
  huzur: 'sakin', dinginlik: 'sakin', kabul: 'sakin', pazar: 'sakin', ilkkar: 'sakin', gecegezisi: 'sakin',
  // hüzünlü / zor anlar: destek, ışık
  huzun: 'destek', ozlem: 'destek', ayrilik: 'destek', yalnizlik: 'destek', kaygi: 'destek', tukenmislik: 'destek', dusunce: 'destek', uyku: 'destek',
  // enerjik
  motivasyon: 'enerji', cosku: 'enerji', cesaret: 'enerji', uyanis: 'enerji', ozgurluk: 'enerji',
  // rüya gibi
  hayal: 'ruya', merak: 'ruya', umut: 'ruya', degisim: 'ruya',
  // odak
  odak: 'odak', yaraticilik: 'odak', sinav: 'odak',
  // sıcak / şefkat
  ozsevgi: 'sicak', sukran: 'sicak', tekbasina: 'sicak', nostalji: 'sicak',
  // ☀️ öğlen modları
  kafe: 'sicak', okyanus: 'sakin', zen: 'sakin', calisma: 'odak', bulut: 'ruya',
};

// [ana renk, ikinci renk, parıltı]
export const PALETTE = {
  sakin: ['#ffb38a', '#ffd9a8', '#fff1d0'],
  destek: ['#9fb8ff', '#c9b8ff', '#e8f0ff'],
  enerji: ['#ff5e7e', '#ffc23d', '#fff2a0'],
  ruya: ['#b48cff', '#7fd8ff', '#f0e0ff'],
  odak: ['#7fe0c0', '#b8f0a0', '#e8fff4'],
  sicak: ['#ff8fb0', '#ffb070', '#fff0e0'],
};
// Moda özel renk düzeltmeleri (grubun içinde belirgin olanlar)
const MOOD_PALETTE = {
  ilkkar: ['#cfe6ff', '#ffffff', '#eaf6ff'],
  nostalji: ['#d9a86c', '#f0d2a0', '#fff0d8'],
  gecegezisi: ['#ffd27a', '#9fc0ff', '#fff4d0'],
  okyanus: ['#5fd0e0', '#ffe08a', '#effcff'],
  zen: ['#ffb0c8', '#a8e0a0', '#fff0f4'],
  bulut: ['#ffb8d8', '#b8c8ff', '#fff4fb'],
};

const THANKS = {
  sakin: {
    tr: ['Teşekkürler {u}, bu sakinliği birlikte paylaşıyoruz', 'Sağ ol {u}, çay hâlâ sıcak', 'Teşekkürler {u}, ne güzel bir an'],
    en: ['Thank you {u}, sharing this calm together', 'Thanks {u}, the tea is still warm', 'Thank you {u}, what a lovely moment'],
  },
  destek: {
    tr: ['Teşekkürler {u}, yanımda olduğun için', 'Sağ ol {u}, oda biraz aydınlandı', 'Teşekkürler {u}, yalnız değiliz'],
    en: ['Thank you {u} for being here', 'Thanks {u}, the room feels a little brighter', "Thank you {u}, we're not alone"],
  },
  enerji: {
    tr: ['Teşekkürler {u}, enerji geldi!', 'Sağ ol {u}, hadi devam!', 'Teşekkürler {u}, harika!'],
    en: ['Thank you {u}, energy boost!', "Thanks {u}, let's keep going!", 'Thank you {u}, amazing!'],
  },
  ruya: {
    tr: ['Teşekkürler {u}, hayal biraz daha parladı', 'Sağ ol {u}, gökyüzü seninle güzel', 'Teşekkürler {u}, birlikte hayal kuralım'],
    en: ['Thank you {u}, the dream shines brighter', 'Thanks {u}, the sky looks lovely with you', "Thank you {u}, let's dream together"],
  },
  odak: {
    tr: ['Teşekkürler {u}, odak tam', 'Sağ ol {u}, birlikte çalışıyoruz', 'Teşekkürler {u}, bir adım daha'],
    en: ['Thank you {u}, focus on', "Thanks {u}, we're working together", 'Thank you {u}, one more step'],
  },
  sicak: {
    tr: ['Teşekkürler {u}, kalbim ısındı', 'Sağ ol {u}, çok naziksin', 'Teşekkürler {u}, iyi ki buradasın'],
    en: ['Thank you {u}, that warmed my heart', "Thanks {u}, you're so kind", "Thank you {u}, glad you're here"],
  },
};
// ☀️ Öğlen modlarına özel teşekkürler (sahneye uygun; yine sırayla, rastgele değil)
const DAY_THANKS = {
  kafe: { tr: ['Teşekkürler {u}, kahve molası seninle güzel ☕', 'Sağ ol {u}, bir yudum da senin için', 'Teşekkürler {u}, güneş masaya vurdu'], en: ['Thank you {u}, coffee break is better with you ☕', 'Thanks {u}, one sip for you too', 'Thank you {u}, the sun just hit the table'] },
  okyanus: { tr: ['Teşekkürler {u}, dalgalar sana selam söylüyor 🌊', 'Sağ ol {u}, deniz bugün çok sakin', 'Teşekkürler {u}, ufuk seninle daha güzel'], en: ['Thank you {u}, the waves say hi 🌊', 'Thanks {u}, the sea is so calm today', 'Thank you {u}, the horizon looks better with you'] },
  zen: { tr: ['Teşekkürler {u}, bahçede bir çiçek açtı 🌸', 'Sağ ol {u}, birlikte nefes alalım', 'Teşekkürler {u}, kelebekler sana uçuyor'], en: ['Thank you {u}, a flower just bloomed 🌸', "Thanks {u}, let's breathe together", 'Thank you {u}, the butterflies fly to you'] },
  calisma: { tr: ['Teşekkürler {u}, odak tazelendi ✏️', 'Sağ ol {u}, birlikte çalışıyoruz', 'Teşekkürler {u}, küçük bir adım daha'], en: ['Thank you {u}, focus refreshed ✏️', "Thanks {u}, we're working together", 'Thank you {u}, one more small step'] },
  bulut: { tr: ['Teşekkürler {u}, gökkuşağı senin için 🌈', 'Sağ ol {u}, bulutlar biraz daha yumuşadı', 'Teşekkürler {u}, birlikte hafifleyelim'], en: ['Thank you {u}, a rainbow for you 🌈', 'Thanks {u}, the clouds got a little softer', "Thank you {u}, let's feel lighter together"] },
};
const NONAME = { tr: 'dostum', en: 'friend' };

export const groupOf = (moodId) => MOOD_GROUP[moodId] || 'sakin';
export const paletteOf = (moodId) => MOOD_PALETTE[moodId] || PALETTE[groupOf(moodId)];

/** n: o yayındaki kaçıncı hediye (sırayla dönen cümle; rastgele değil). */
export function thanksText(moodId, lang, user, n = 0) {
  const list = (DAY_THANKS[moodId] || THANKS[groupOf(moodId)] || THANKS.sakin)[lang === 'en' ? 'en' : 'tr'];
  const name = user && String(user).trim() ? String(user).trim() : NONAME[lang === 'en' ? 'en' : 'tr'];
  return list[n % list.length].replace('{u}', name);
}

/** Moda göre karakter/oda tepkisi: s.overrides'a süreli değerler yazar. */
export function moodReaction(s, moodId, dur, catComes) {
  const until = s.t + dur;
  switch (groupOf(moodId)) {
    case 'sakin': catComes(s, dur); s.overrides.fx_fireflies = { v: 0.5, until }; break;
    case 'destek': s.overrides.lamp = { v: 0.75, until }; s.overrides.fx_glow = { v: 0.6, until }; catComes(s, dur); break;
    case 'enerji': s.overrides.fx_confetti = { v: 0.8, until: s.t + Math.min(dur, 6) }; break;
    case 'ruya': s.overrides.fx_sparkle = { v: 0.7, until }; s.overrides.moon = s.overrides.moon || { v: 1.2, until }; break;
    case 'odak': s.overrides.fx_glow = { v: 0.4, until }; break;
    case 'sicak': catComes(s, dur); s.overrides.lamp = { v: 0.9, until }; s.overrides.fx_glow = { v: 0.35, until }; break;
  }
}
