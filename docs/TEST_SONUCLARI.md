# Test sonuçları (5 Aralık 2026)

## Yapılan testler (masaüstü, otomatik + tarayıcı)
| Test | Sonuç | Nasıl |
|---|---|---|
| 20 mod tanımı, ilk 5 tam | ✅ | `npm test` |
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
