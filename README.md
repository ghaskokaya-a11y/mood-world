# 🌙 MOOD WORLD

**Herkes uyur, bazı zihinler susmaz.** · *30 ruh hali. Bir dünya. Kontrol sende.*

Türkiye pazarı için, iPhone'dan TikTok LIVE "mobil oyun" yayınıyla yayınlanmak üzere tasarlanmış, Türkçe, gerçek zamanlı 2D animasyonlu, etik etkileşimli bir **PWA** (ana ekrana eklenebilir web uygulaması).

![Karakter](assets/design/karakter-tasarim-dosyasi.png)

## Ne çalışıyor (doğrulandı)

| Özellik | Durum |
|---|---|
| 1080×1920 (9:16) katmanlı 2D sahne, 30 FPS sınırı, düşük DPR | ✅ |
| Özgün karakter "Ay" (mor ten, hilalli bere, kulaklık) + kedi "Simit" | ✅ |
| Yağmurlu İstanbul gecesi odası: Boğaz, köprü, siluet, şehir ışıkları, yağmur, cam damlaları, perde, lamba, dijital saat, çay/kahve, gece→şafak | ✅ |
| İlk 5 mod tam sahne (Fazla Düşünmek, Uykusuzluk, Yalnızlık, Huzur, Hayal Kurmak) | ✅ |
| Diğer 15 mod: ayrı poz, renk, efekt, yüz ifadesi, ortam sesi ve Türkçe söz | ✅ (sade sürüm — bkz. docs/MOD_URETIM_PLANI.md) |
| Prosedürel animasyon: nefes, göz kırpma, baş eğme, yudumlama, el sallama, gözyaşı, kedi yürüme/kuyruk/esneme/mırlama, poz geçişleri | ✅ |
| 7 hediye animasyonu (manuel tetikleme) + teşekkür | ✅ |
| Ücretsiz yorum komutları + 3 dakikada bir oylama, kişi başı 1 oy | ✅ (test modunda) |
| Olay sistemi: benzersiz kimlik, zaman, kaynak doğrulama, tekrar engelleme, real/manual/test/auto ayrımı | ✅ |
| Mobil uyumlu yönetim paneli (önizleme, 30 mod, hediye, oylama, ses, atmosfer, istatistik, hata kaydı, acil durdur) | ✅ |
| 12 kanallı özgün sentez ses: yağmur, rüzgâr, okyanus, şömine, gece, şehir, saat, mırıltı, ambient pad, piyano, lo-fi ritim, efektler. Kanal başına aç/kapat + seviye, yumuşak mod geçişi, sınırlayıcı | ✅ |
| Beğeni / takip / yorum / hediye tepkileri (test simülasyonu, ekranda TEST etiketi) | ✅ |
| Sesli demo videoları (uygulama kodundan render): 30 sn tanıtım, 5 dk 20 mod, 10 dk prova + 20 ekran görüntüsü + yayın önizlemesi | ✅ → docs/DEMO_RAPORU.md |
| PWA: manifest, service worker, çevrimdışı, iOS ana ekran ikonu, ekran açık kalma (Wake Lock) | ✅ (kod) |
| 40 sn tanıtım videosu MP4 (dist/) | ✅ |
| Birim testleri (9/9) | ✅ |

## Ne çalışmıyor / yapılmadı (dürüst liste)

- **Gerçek TikTok yorum ve hediye bağlantısı YOK.** Mobil yayının herkese açık bir olay API'si sağladığına dair resmî bir kaynak bulamadım. Gayriresmî (tersine mühendislik) kütüphaneler bilerek kullanılmadı. Uygulama "real" kaynaklı olayları reddeder. Yorum/hediye tepkileri **manuel** ya da **TEST etiketli** çalışır. → docs/TIKTOK_BAGLANTI.md
- **Fiziksel iPhone'da ve TikTok yayınında test edilmedi.** Test yalnızca masaüstü tarayıcıda ve Node'da yapıldı. Test adımları için → docs/TEST_SONUCLARI.md
- **Kalıcı HTTPS linki verilmedi.** Ücretsiz seçenekler docs/MOBIL_KURULUM.md dosyasında. Hesap açmak sizin onayınızı gerektirir.
- 6–20. modlar ilk 5 kadar ayrıntılı "hikâyeli" sahneler değil.

## Hızlı başlangıç

```powershell
npm run dev        # http://localhost:5173  ve  /admin.html
npm test           # birim testleri
npm run promo      # 40 sn ilk tanıtım (ffmpeg gerekir)
cd tools; node render-video.mjs promo30   # ayrıca: demo5 | prova10 | shots | onizleme
npm run assets     # karakter dosyası, sprite ve ikonları yeniden üretir
```

URL parametreleri: `?mood=huzur` · `?lang=en` · `?auto=0` (otomatik döngü kapalı) · `?voteEvery=120` · `?promo=1` (40 sn tanıtım akışı) · `?dpr=1` (pil tasarrufu) · `?relay=URL&key=ANAHTAR` (ikinci cihaz).

## Proje yapısı

```
index.html  admin.html  manifest.webmanifest  sw.js
src/engine (util, stage)  scenes (room)  characters (hero, cat)  animations (effects)
src/moods (30 mod + promo)  audio  events (bus, gifts)  voting  admin (panel, transport)
src/security (komut doğrulama)  analytics (oturum)  localization (tr/en)
assets/ (design, sprites, icons)  server/relay.mjs (isteğe bağlı)  tools/ (render araçları)
tests/  docs/  dist/MOOD_WORLD_tanitim_40sn.mp4
```

**Teknik karar:** İstek TypeScript + Vite + PixiJS öneriyordu. Bunun yerine **derleme gerektirmeyen ES modülleri + Canvas 2D** seçildi. Sebepler: (1) Bilgisayara bağımlılık yok, dosyalar herhangi bir statik HTTPS barındırıcıya olduğu gibi yüklenir. (2) Aynı çizim kodu Node'da birebir çalışır, tanıtım videosu bu sayede gerçek uygulamadan üretildi. (3) PixiJS'in WebGL ek yükü bu sade vektör stil için gereksiz. Tipler JSDoc ile belgelendi. İleride TS'ye geçiş mekaniktir.

## Belgeler

**Canlı adres:** https://ghaskokaya-a11y.github.io/mood-world/ · panel: `/admin.html`

- **[iPhone ile yayın + bilgisayardan yönetim](docs/IPHONE_YAYIN.md)** (`telefon-yayini.cmd`) · **[Bilgisayardan TikTok LIVE Studio yayını](docs/LIVE_STUDIO_KURULUM.md)** · **[Bilimsel dayanak + 30 mod tablosu](docs/BILIMSEL_RAPOR.md)** · **[Demo test raporu](docs/DEMO_RAPORU.md)** · [Mobil kurulum](docs/MOBIL_KURULUM.md) · [TikTok bağlantı kılavuzu](docs/TIKTOK_BAGLANTI.md) · [Bilimsel araştırma raporu](docs/BILIMSEL_RAPOR.md)
- [Maliyet tablosu](docs/MALIYET.md) · [30 günlük pazarlama planı](docs/PAZARLAMA_30_GUN.md) · [Test sonuçları](docs/TEST_SONUCLARI.md)
- [15 mod üretim planı](docs/MOD_URETIM_PLANI.md) · [Karakter](docs/KARAKTER.md)

## Etik ilkeler (kodda uygulanmış)
Rastgele ücretli ödül yok. Hediyeler oylamayı etkilemez (oylama modülü hediye verisi almaz). Hediye göndermeyen izleyici tüm deneyime erişir. Yapay aciliyet, suçluluk veya kayıp baskısı yok. Kişi bazlı harcama profili tutulmaz. Çocuklara hediye çağrısı yok.
