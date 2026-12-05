// Türkçe (ana) ve İngilizce metinler.
const S = {
  tr: {
    thanks: (u) => (u ? `Teşekkürler ${u}!` : 'Teşekkürler!'),
    follow: (u) => (u ? `Hoş geldin ${u}!` : 'Hoş geldin!'),
    interact_kedi: (u) => `${u} kediyi sevdi`,
    interact_cay: (u) => `${u} çay koydu`,
    interact_kahve: (u) => `${u} kahve yaptı`,
    interact_yagmur: (u) => `${u} yağmuru getirdi`,
    hints: ['Yorum yaz: !kedi  !cay  !kahve  !yagmur', 'Modu değiştir: yoruma 1 2 3 4 ya da 5 yaz', 'Herkes uyur, bazı zihinler susmaz.'],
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
    hints: ['Comment: !kedi (cat)  !cay (tea)  !kahve (coffee)  !yagmur (rain)', 'Change the mood: comment 1 2 3 4 or 5', 'Everyone sleeps; some minds never go quiet.'],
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
