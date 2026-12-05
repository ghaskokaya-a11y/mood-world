# MOOD WORLD — Görsel ve canlı demo test raporu (5 Aralık 2026)

## 1. 30 mod (güncelleme: 21–30 onayınızla eklendi, 5 Aralık 2026)

Aşağıdaki 10 mod uygulamaya eklendi. Tam tablo: docs/BILIMSEL_RAPOR.md, görüntüler: `dist/ekran-goruntuleri/21…30`. Videolar 20 modlu sürümle çekildi.

### İlk durum: proje planında 30 değil 20 mod vardı
İlk üretim emrinde ve mevcut kodda **20 mod** tanımlı (5 tam + 15 sade). "30 mod" hiçbir yerde planlanmadı. Bu yüzden testler ve videolar **20 modu** kapsıyor. 10 modun "eksik" olduğunu gizlemiyorum, onlar hiç tasarlanmamıştı.

**Öneri: 21–30 için 10 yeni mod** (onayınızla eklenir, her biri ≈15 satır + gerekirse küçük bir efekt):

| # | Mod | Atmosfer / animasyon fikri | Ses |
|---|---|---|---|
| 21 | Nostalji | Sepya ton, eski fotoğraf albümü, plak | Piyano + plak hışırtısı |
| 22 | Şükran | Sıcak lamba, kalpten yükselen ışık | Pad + şömine |
| 23 | Merak | Teleskopla gökyüzüne bakma, kayan yıldız | Gece cırcır + çan |
| 24 | Cesaret | Şafakta pencereyi açma, rüzgârda perde | Rüzgâr + lo-fi |
| 25 | Yağmurlu Pazar | Battaniyeye sarılı, kitap okuma | Yağmur + piyano |
| 26 | Uyanış | Sabah kahvesi, güneş ışığı odaya giriyor | Şehir + lo-fi |
| 27 | Coşku | Konfeti, dans eden kedi | Lo-fi (daha hızlı) |
| 28 | Sınav Gecesi | Masada kitaplar, saat, kahve | Saat + odak lo-fi |
| 29 | İlk Kar | Pencerede kar yağışı, buğulu cam | Rüzgâr + piyano |
| 30 | Gece Yürüyüşü | Pencereden sokak lambaları, martılar | Okyanus + şehir |

## 2. Teslim edilen görseller ve videolar (`dist/`)
Hepsi **çalışan uygulamanın kendi kodundan** üretildi: görüntü `src/engine/stage.js`, ses `src/audio/audio.js` (OfflineAudioContext). Konsept görsel ya da storyboard değiller. Üretim aracı: `tools/render-video.mjs`.

| Dosya | İçerik |
|---|---|
| `MOOD_WORLD_tanitim_30sn.mp4` | 30 sn sinematik tanıtım: kamera yakın plandan genel plana, Türkçe altyazı, logo kartı |
| `MOOD_WORLD_20_mod_demo_5dk.mp4` | 20 modun her biri 15 sn, her modda bir simüle etkileşim (beğeni / takip / yorum / hediye) |
| `MOOD_WORLD_canli_prova_10dk.mp4` | 10 dk kesintisiz prova: otomatik atmosfer döngüsü, 3 oylama turu, rastgele (tohumlu) simüle olaylar |
| `ekran-goruntuleri/01…20-*.png` | Her mod için 1080×1920 ekran görüntüsü |
| `canli-yayin-onizleme.png` | Temsili canlı yayın kaplaması: güvenli alan kontrolü (TikTok arayüzü değildir) |
| `MOOD_WORLD_tanitim_40sn.mp4` | İlk sürümün tanıtımı (eski ses motoru) |

Videolardaki her izleyici olayı **simüle** ve ekranda "TEST" / "SİMÜLE" etiketiyle görünür.

**Önizlemeden çıkan düzeltme:** Komut ipucu satırı TikTok'un alt yorum akışıyla çakışıyordu. Sözün altına taşındı, baloncuk varken gizleniyor.

## 3. Ses sistemi
- **12 kanal:** yağmur, rüzgâr, okyanus, şömine, gece (cırcır böceği), şehir, saat, mırıltı, pad/ambient, piyano, lo-fi ritim (kick/snare/hi-hat/bas + plak hışırtısı), efektler.
- **Lo-fi:** 72 BPM, swing'li sekizlikler, Fmaj7–Em7–Dm7–Cmaj7 akor yürüyüşü. **Piyano:** additive sentez, arpej + seyrek pentatonik melodi.
- **Mod geçişi:** Her kanal yeni seviyesine 1,5 sn zaman sabitiyle kayar (≈5 sn'de tam geçiş). Ani sıçrama olmaz.
- **Ani yüksek ses koruması:** Ana çıkışta sıkıştırıcı (−20 dB eşik, 4:1). Efektler kısık, beğeni sesi en fazla 1,5 sn'de bir çalar.
- **Ölçüm (30 sn tanıtım):** ortalama −18,2 dB, tepe −2,9 dBFS → kırpılma yok.
- **Kullanım hakkı:** Her ses bu projenin kodunda **sentezlenir**: kayıt, örnek veya telifli müzik yok. Bu nedenle sesler projeye aittir ve canlı yayında kullanılabilir. (Hukuki görüş değildir. Platformların otomatik telif sistemleri bazen özgün sesleri de yanlışlıkla işaretleyebilir.)
- **Sınır:** Ben sesi duyamıyorum. Seviyeleri ve kırpılmayı ölçtüm ama "rahatlatıcı mı, gerçekçi mi" yargısı sizin kulağınıza kalıyor. Sentez sesler, gerçek kayıtlar kadar doğal olmayabilir.

## 4. Modların test kapsamı (20/20)
| Kontrol | Yöntem | Sonuç |
|---|---|---|
| Görsel atmosfer | 20 ekran görüntüsü + demo videosu | ✅ her modun ayrı paleti, ışığı ve efekti var |
| Karakter animasyonu | nefes, göz kırpma, mod döngüleri (yudumlama, dönme, süzülme…) | ✅ |
| Kedi | uyuma → uyanma → yere inip gezinme → geri dönme (70 sn döngü), oturma, esneme, mırlama, karaktere gelme | ✅ |
| Ses | her modun ayrı 12 kanallı karışımı, offline render ile ölçüldü | ✅ (dinleme testi sizde) |
| Etkileşimler | yorum (!kedi !çay !kahve !yağmur, Türkçe karakterli), beğeni, takip, 7 hediye, oylama | ✅ simülasyon |
| Geçişler | poz çapraz geçişi 1,3 sn, renk ve ses yumuşak geçiş | ✅ |

## 5. TikTok etkileşimi — gerçek ve simülasyon ayrımı
| Olay | Gerçek TikTok | Bu demoda |
|---|---|---|
| Yorum | ❌ otomatik bağlantı yok | Simüle (TEST). Canlıda yayıncı panelden tetikler |
| Beğeni | ❌ | Simüle: sağ alttan kalpler, karakter gülümser, baloncuk spam'i yok |
| Takip | ❌ | Simüle: "Hoş geldin …" + parıltı + kedi selamı |
| Hediye | ❌ | Simüle veya panelden **manuel** (gerçek hediyeyi görünce) |
| Oylama | Sayım otomatik değil | Yayıncı kazananı panelden seçer, sahte sayaç yok |

Hediye göndermeyen izleyici her şeye erişir: oylama, komutlar ve tüm modlar ücretsiz. Rastgele ödül, geri sayım baskısı veya sıralama yok.

## 6. Teknik doğrulama
Ayrıntılı ölçümler: `docs/TEST_SONUCLARI.md` → "Performans ve dayanıklılık".

| Konu | Durum |
|---|---|
| Mobil canlı yayın bağlantısı | ❌ test edilmedi (fiziksel iPhone ve TikTok hesabı gerekir; yayın sizin onayınız olmadan başlatılmaz) |
| TikTok erişim şartları | Araştırıldı: 18+, takipçi eşiği bölgeye göre (~1.000 yaygın). Kaynaklar: docs/TIKTOK_BAGLANTI.md |
| Uzun süre performans | 60 dk simülasyon testi (bellek sınırlı) + tarayıcıda ölçüm |
| RAM / CPU / GPU | Masaüstü Chromium'da ölçüldü. iPhone değerleri farklı olacak. GPU ayrıca ölçülemedi |
| Bağlantı kopması | Service worker ile çevrimdışı açılış test edildi |
| GitHub güncelleme | `git push` → GitHub Pages otomatik yeniden yayınlar (test edildi) |
| Toplam işletme maliyeti | **0 USD/ay** (GitHub Pages ücretsiz, ücretli servis yok). Hariç: telefonun mobil verisi/elektriği, isteğe bağlı alan adı ve Apple Developer |
