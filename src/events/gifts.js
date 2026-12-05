// Hediye → animasyon eşleştirmesi (KONSEPT). Buradaki anahtarlar uygulama içi adlardır;
// gerçek TikTok hediye adları/erişilebilirliği doğrulanmadı. Gerçek hediye geldiğinde yayıncı
// yönetim panelinden ilgili animasyonu elle tetikler. Animasyonlar belirli ve öngörülebilirdir:
// rastgele ödül, şans mekaniği veya "daha fazla gönder" baskısı yoktur.
export const GIFTS = {
  gul:     { label: { tr: 'Gül',     en: 'Rose' },      fx: 'flowers',     dur: 9 },
  kalp:    { label: { tr: 'Kalp',    en: 'Heart' },     fx: 'hearts',      dur: 7, catHug: true },
  kahve:   { label: { tr: 'Kahve',   en: 'Coffee' },    fx: 'coffee',      dur: 8, hold: 'coffee' },
  ay:      { label: { tr: 'Ay',      en: 'Moon' },      fx: 'moon',        dur: 9, moon: true },
  kelebek: { label: { tr: 'Kelebek', en: 'Butterfly' }, fx: 'butterflies', dur: 9 },
  yildiz:  { label: { tr: 'Yıldız',  en: 'Star' },      fx: 'starshower',  dur: 7 },
  galaksi: { label: { tr: 'Galaksi', en: 'Galaxy' },    fx: 'galaxy',      dur: 14, dream: true },
};
