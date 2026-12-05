# Test sonuçları (5 Aralık 2026)

## Yapılan testler (masaüstü, otomatik + tarayıcı)
| Test | Sonuç | Nasıl |
|---|---|---|
| 30 mod tanımı, ilk 5 tam | ✅ | `npm test` |
| Tekrarlanan olay engelleme | ✅ | birim testi |
| Doğrulanmamış "real", bayat, sahte kaynaklı olay reddi | ✅ | birim testi |
| Türkçe yorum ayrıştırma (!Düşünce, !çay, !oyla 3) | ✅ | birim testi |
| Oylama: kişi başı 1 oy, öngörülebilir eşitlik, hediye etkisi yok | ✅ | birim testi + tarayıcı |
| Komut beyaz listesi ve metin temizleme | ✅ | birim testi |
| Tüm modlar ve hediyeler hatasız çizim | ✅ | birim testi |
| 60 dakikalık simüle çalışma (36.000 güncelleme, mod ve hediye döngüsü): bellek/durum sınırlı | ✅ | birim testi (hızlandırılmış simülasyon, gerçek zamanlı değil) |
| Yayın ekranı açılışı, ses başlatma (AudioContext "running") | ✅ | Claude tarayıcısı (Chromium) |
| Panel → sahne: mod değişimi, test hediyesi (TEST etiketli), 10 test oyu, !kedi | ✅ | Claude tarayıcısı |
| Yayıncının kazananı elle seçmesi, sıfır oyda sayı gizleme | ✅ | Claude tarayıcısı |
| Konsol hataları | ✅ yok | Claude tarayıcısı |
| 9:16 letterbox, panelin 375 px genişlikte görünümü | ✅ | viewport emülasyonu |
| Service worker kaydı | ✅ | Chromium (ilk sürümde eski dosya sunma hatası bulundu → "önce ağ"a çevrildi) |
| 40 sn MP4 (1080×1920, 30 fps, H.264 + AAC) | ✅ | ffprobe |

## YAPILMAYAN testler (fiziksel cihaz/hesap gerektirir)
iPhone Safari açılışı · PWA ana ekrana ekleme · gerçek pil tüketimi · gerçek 60 dk kesintisiz çalışma · düşük internet · TikTok mobil oyun yayını ile uyumluluk · uygulama sesinin yayına gidip gitmediği · tek iPhone'da panel görünürlüğü. **Bunlar tamamlanmış gösterilmemiştir.**

## Sizin için iPhone test adımları
1. **Açılış:** HTTPS linkini Safari'de aç → "Başlamak için dokun" → yağmur sesi ve animasyon geliyor mu?
2. **PWA:** Paylaş › Ana Ekrana Ekle → ikondan aç → adres çubuğu yok mu? Uçak modunda yeniden aç → açılıyor mu (çevrimdışı)?
3. **Modlar:** Aynı cihazda Safari'de ikinci sekmede `/admin.html` → 1–5. modlara bas → sahne değişiyor mu? (Panelin üstünde "yayın ekranı bağlı" yazmalı.) Not: ana ekran uygulaması ile Safari sekmesi aynı BroadcastChannel'ı paylaşmayabilir. Paylaşmıyorsa test için ikisini de Safari sekmesinde açın.
4. **Ses:** Paneldeki ses kanallarını tek tek kapat/aç.
5. **60 dakika:** Şarja tak, ekran kilidi kapalı, 60 dk bırak → donma, ısınma, pil yüzdesi farkını not et. Isınırsa `?dpr=1`.
6. **TikTok (yalnızca hazır olduğunuzda, kendiniz başlatın):** + › LIVE › Mobile Gaming › ekran kaydı izni → MOOD WORLD'e dön → izleyici tarafı için ikinci bir telefondan yayına bakın: görüntü ve **ses** geliyor mu?
7. **Panel görünürlüğü:** Yayın açıkken panele geçin → ikinci telefondan görünüyor mu? (Beklenen: evet, tüm ekran yayınlanır. Bu yüzden yayında otomatik döngü veya ikinci cihaz kullanın.)
8. **Bağlantı kopması:** Wi-Fi'yi kapat-aç → sahne çalışmaya devam ediyor mu? (Uygulama çevrimdışı çalışır, yalnızca röle bağlantısı etkilenir.)

## Performans ve dayanıklılık (5 Aralık 2026, masaüstü Chromium)
| Ölçüm | Sonuç |
|---|---|
| Kare maliyeti (update + render, 6 mod + hediye + beğeni yükü) | medyan **5,0 ms**, p95 6,6 ms, en kötü 8,3 ms. 33 ms bütçenin ≈%15'i |
| Ölçülen kare hızı | 26,9 FPS. Aynı anda arka planda 10 dk video render'ı CPU'yu kullanıyordu, hedef 30 FPS |
| JS bellek | 3–5 MB. Mod değişimlerinde büyümedi. 60 dk simülasyon testinde efekt listeleri sınırlı kaldı |
| Kanvas | önizleme panelinde 474×843 (DPR sınırı 1,5). iPhone'da tam ekran çözünürlük daha yüksek olur |
| GPU | Tarayıcıdan ölçülemiyor. Canvas 2D, WebGL yok |
| Bağlantı kopması | Sunucu kapatıldı → sayfa service worker önbelleğinden açıldı, animasyon ve ses devam etti. Bağlantı gelince network-first güncel dosyayı alır |
| Video render (Node) | 1080×1920 30 FPS, aynı sahne kodu. 5 dk video ≈20 dk'da üretildi |

**Sınır:** Bunlar masaüstü değerleri. iPhone'da CPU, ısınma ve pil tüketimi **ölçülmedi**. İlk canlı denemeden önce telefonda 30 dk'lık bir kapalı prova önerilir (docs/MOBIL_KURULUM.md).
