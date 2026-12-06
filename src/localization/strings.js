// Türkçe (ana) ve İngilizce metinler.
const S = {
  tr: {
    thanks: (u) => (u ? `Teşekkürler ${u}!` : 'Teşekkürler!'),
    follow: (u) => (u ? `Hoş geldin ${u}!` : 'Hoş geldin!'),
    interact_kedi: (u) => `${u} kediyi sevdi`,
    interact_cay: (u) => `${u} çay koydu`,
    interact_kahve: (u) => `${u} kahve yaptı`,
    interact_yagmur: (u) => `${u} yağmuru getirdi`,
    interact_selam: (u) => `${u} selam verdi ☀️`,
    hints: ['Mod her 3 dakikada değişir · istek için yoruma 1–5 yaz', 'Herkes uyur, bazı zihinler susmaz.'],
    hintsDay: ['Öğlen modu · istersen yoruma 1–5 yaz, sıradaki manzarayı seç', 'Kısa bir mola: omuzlarını bırak, biraz su iç.', 'Sadece izlemek de yeter; yazmak zorunda değilsin.'],
    voteTitle: 'Sıradaki ruh hali? Yaz: !1 !2 !3',
    voteResult: 'Seçildi!',
    test: 'TEST',
    pause: 'Kısa bir mola. Birazdan buradayız.',
    tap: 'Başlamak için dokun',
  },
  en: {
    thanks: (u) => (u ? `Thank you ${u}!` : 'Thank you!'),
    follow: (u) => (u ? `Welcome ${u}!` : 'Welcome!'),
    interact_kedi: (u) => `${u} petted the cat`,
    interact_cay: (u) => `${u} poured tea`,
    interact_kahve: (u) => `${u} made coffee`,
    interact_yagmur: (u) => `${u} brought the rain`,
    interact_selam: (u) => `${u} said hi ☀️`,
    hints: ['The mood changes every 3 minutes · comment 1–5 to request', 'Everyone sleeps; some minds never go quiet.'],
    hintsDay: ['Afternoon mode · comment 1–5 to pick the next view if you like', 'A short break: drop your shoulders, drink some water.', 'Just watching is enough; no need to type.'],
    voteTitle: 'Next mood? Type: !1 !2 !3',
    voteResult: 'Chosen!',
    test: 'TEST',
    pause: 'A short break. Back soon.',
    tap: 'Tap to start',
  },
};

export function T(lang, key, arg) {
  const v = (S[lang] || S.tr)[key] ?? S.tr[key];
  return typeof v === 'function' ? v(arg) : v;
}
