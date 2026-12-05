# TikTok bağlantı kılavuzu

> **iPhone yayını + bilgisayardan yönetim:** [IPHONE_YAYIN.md](IPHONE_YAYIN.md) · `telefon-yayini.cmd`
> **Bilgisayardan yayın (LIVE Studio):** [LIVE_STUDIO_KURULUM.md](LIVE_STUDIO_KURULUM.md) · `yayin-penceresi.cmd`

## Gerçek durum (Aralık 2026 itibarıyla araştırma)
- **Mobil oyun yayını:** Üçüncü taraf kılavuzlara göre akış şöyle: TikTok'ta **+ › LIVE › Mobile Gaming**, oyun konusu seçilir, iOS **ekran kaydı (ReplayKit yayın uzantısı)** izni verilir, sonra uygulamaya geçilir. Bu yöntemle **tüm ekran** yayınlanır: bildirimler ve başka uygulamaya geçişler de görünür. Menü adları sürüme göre değişebilir.
- **Uygunluk:** TikTok Newsroom'a göre LIVE yayın açmak ve LIVE Gifts kullanmak için **18 yaş** şartı var. Takipçi eşiği bölgeye göre değişiyor; kaynakların çoğu ~1.000 diyor. Uygulamada kendi hesabınızda doğrulayın.
- **Olay erişimi:** Mobil oyun yayınının yayındaki uygulamaya **yorum/hediye olaylarını ileten resmî, herkese açık bir API'si olduğuna dair bir kaynak bulamadım.** Bu yüzden uygulama otomatik hediye algılaması **yapmaz**.
- **Kullanılmayanlar (bilerek):** Gayriresmî "TikTok Live connector" kütüphaneleri (tersine mühendislik), çerez/oturum toplama, kazıma. Bunlar platform kurallarını ihlal edebilir ve hesabı riske atar.

## Uygulamanın yaptığı
| İhtiyaç | Çözüm |
|---|---|
| Yorum komutları | Yorumu TikTok'ta gördüğünüzde paneldeki etkileşim butonları (kedi/çay/kahve/yağmur), mod butonları veya "Oylamayı başlat". Test alanı **yalnızca deneme** içindir, olayları "test" diye işaretler ve yayında **TEST** etiketi gösterir |
| Hediyeler | Paneldeki **Manuel** hediye butonları, belirli ve öngörülebilir animasyon + teşekkür. İsterseniz gönderen adını yazın |
| Canlılık | Otomatik atmosfer döngüsü + otomatik oylama paneli + sahneye dokunma |
| Gelecek | TikTok resmî bir olay erişimi sunarsa: `src/events/bus.js` içindeki `verifyReal` doğrulayıcısı + sunucu tarafı imza doğrulaması eklenir. Ancak o zaman "real" olaylar kabul edilir |

> **Oylama gerçek yayında nasıl işler:** "!1 !2 !3" yorumları otomatik sayılamaz. Oylama paneli izleyiciyi yorum yazmaya davet eder. Siz yorumlara bakıp kazanan modu panelden seçersiniz, oylama o seçenekle kapanır. Hiç oy işlenmediyse yayında sayı gösterilmez: sahte sayaç yoktur. Bunu izleyiciye açıkça söyleyin ("sonucu yorumlara göre ben açıklıyorum").

## PWA yetmezse: yerel iOS uygulaması
PWA ekran yayınıyla uyumlu olmalı (yayın tüm ekranı kaydeder). Sorun çıkarsa (ör. ses yayına gitmezse) iki seçenek var: (1) WKWebView sarmalayıcı, (2) ReplayKit'li yerel uygulama. Bunun için **Apple Developer Program (yıllık ücretli)** ve Xcode için Mac gerekir. Onayınız olmadan başlatılmadı.

## Yayın öncesi kontrol listesi
1. Rahatsız Etme açık · 2. Panelde döngü ve oylama ayarlı · 3. Uygulama açık, sese dokunuldu · 4. TikTok › LIVE › Mobile Gaming › ekran kaydı izni · 5. Uygulamaya dön, yayından çıkma.

Kaynaklar: [TikTok Newsroom – TikTok LIVE](https://newsroom.tiktok.com/en-africa/tiktoklive) · [Eklipse – mobile gaming on TikTok LIVE](https://blog.eklipse.gg/beginner-guide-2/how-to-get-mobile-gaming-on-tiktok-live.html) · [Restream – follower requirements](https://restream.io/learn/platforms/how-many-followers-do-you-need-to-go-live-on-tiktok/)
