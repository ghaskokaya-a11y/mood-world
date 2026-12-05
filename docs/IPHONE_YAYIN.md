# iPhone ile canlı yayın, bilgisayardan yönetim: adım adım

## Kurulum
```
 iPhone (Safari)                         Bilgisayar (Windows)
 ┌──────────────────────┐   ev Wi-Fi'si   ┌─────────────────────────────┐
 │ MOOD WORLD sahnesi   │ ◄─────────────► │ telefon-yayini.cmd          │
 │ 1080×1920, tam ekran │  komutlar       │  ├ röle sunucusu (port 8787) │
 │ TikTok ekran yayını  │  (şifreli değil │  └ yönetim paneli (tarayıcı) │
 │ bunu yayınlar        │   ama anahtarlı)│    izleyici bunu GÖRMEZ      │
 └──────────────────────┘                 └─────────────────────────────┘
          │ görüntü + ses
          ▼
     TikTok LIVE (Mobile Gaming / ekran yayını)
```

## Gerçek ve simülasyon: ne çalışır, ne çalışmaz
| Özellik | Durum |
|---|---|
| iPhone'un ekranını TikTok'ta yayınlamak | ✅ TikTok'un kendi özelliği (LIVE › Mobile Gaming › ekran yayını). Siz başlatırsınız |
| Bilgisayardan telefondaki sahneyi yönetmek | ✅ Uygulandı ve test edildi (aşağıda) |
| Bağlantı koparsa otomatik yeniden bağlanma | ✅ Uygulandı ve test edildi |
| Sahne bağlantısızken çalışmaya devam etmesi | ✅ Animasyon, kedi, yağmur ve müzik telefonda üretilir. Röle kopsa da durmaz |
| **Gerçek yorum, beğeni ve hediyelerin animasyonu otomatik tetiklemesi** | ❌ **Mümkün değil.** TikTok bunun için resmî bir erişim sunmuyor. Bilinen araçların hepsi gayriresmî (tersine mühendislik), hesabınızı riske atar ve kurallarınız gereği kullanılmadı. Gerçek olaylara tepkiyi panelin **"Canlı yayın tepkileri"** bölümünden **siz** verirsiniz. Ekranda TEST yazmaz, kayıtlarda "manuel" sayılır |
| TikTok hesabınızı ve LIVE erişiminizi kontrol etmek | ❌ Ben hesabınıza erişemem ve giriş yapmam. Kontrol adımı aşağıda, **siz** yapacaksınız |

## A. Bir kez yapılacaklar
1. **LIVE erişimini kontrol edin:** TikTok › alttaki **+** › alt menüde **LIVE** var mı? Varsa içine girin ve konu / kategori listesinde **Mobile Gaming** ya da **Oyun** seçeneğini arayın. LIVE yoksa hesabınız henüz uygun değildir. Kaynaklara göre 18 yaş ve çoğu bölgede ~1.000 takipçi gerekir; bu durumda B'ye geçmeden bana yazın.
2. iPhone: **Ayarlar › Ekran ve Parlaklık › Otomatik Kilit › Asla.** Yayında ekran kapanmasın; ev ağında ekranı açık tutma özelliği tarayıcıda çalışmıyor.
3. iPhone: **Rahatsız Etme / Odak** modunu açın. Ekran yayınında bildirimler izleyiciye görünür.
4. Bilgisayar ve iPhone **aynı Wi-Fi'ye** bağlı olsun. Misafir ağı olmasın.

## B. Her yayında
| # | Nerede | Ne yapılacak |
|---|---|---|
| 1 | Bilgisayar | `mood-world` klasöründe **`telefon-yayini.cmd`** dosyasına çift tıklayın. Siyah pencere açık kalsın |
| 2 | Bilgisayar | **İlk seferde** Windows Güvenlik Duvarı "Node.js" için izin sorar. **Özel ağlar** işaretli olsun, **İzin ver**. Bu izni siz verirsiniz; ben güvenlik ayarlarınızı değiştirmedim |
| 3 | Bilgisayar | Tarayıcıda yönetim paneli açılır. En üstteki **📱 iPhone'da açılacak adres** kutusundaki adresi görün (ör. `http://192.168.1.13:8787/?relay=self&key=…`) |
| 4 | iPhone | **Safari**'ye bu adresi yazın. Anahtar ilk açılıştan sonra adres çubuğundan silinir ve Safari'de saklanır |
| 5 | iPhone | **"Başlamak için dokun"** ekranına dokunun. Ses başlar |
| 6 | iPhone | Adres çubuğundaki **aA › Araç Çubuğunu Gizle**. Sahne tüm ekranı kaplar |
| 7 | Bilgisayar | Panelin üstünde **"yayın ekranı bağlı · Wi-Fi rölesi bağlı"** yazısını görün. Bir mod butonuna basıp telefonda değiştiğini doğrulayın |
| 8 | Bilgisayar | Panelde **otomatik döngü** (önerilen: tüm 30 mod, 6 dk) ve **oylama** (3 dk) ayarlarını yapın |
| 9 | iPhone | TikTok › **+** › **LIVE** › **Mobile Gaming** › başlık yazın › **ekran yayını izni** (iOS "Yayını Başlat") |
| 10 | — | **Yayını başlatmadan önce bana "onay" yazın ya da kendiniz karar verin.** "Go LIVE" düğmesine **siz** basarsınız |
| 11 | iPhone | Yayın başlayınca Safari'ye (MOOD WORLD) dönün. **Yayın boyunca TikTok'a ya da başka uygulamaya geçmeyin**, ekranın tamamı yayınlanır |

## C. Yayın sırasında (bilgisayardan)
- Yorumları ve hediyeleri **TikTok'ta** izleyin: ikinci bir telefon/tablet ya da bilgisayarda tiktok.com üzerinden kendi canlı yayın sayfanız. Girişi kendiniz yaparsınız.
- Gerçek bir olay gördüğünüzde panelden karşılığını verin:
  - `!kedi` / `!cay` / `!kahve` / `!yagmur` yorumları → **Canlı yayın tepkileri** butonları
  - Yeni takipçi → ad yazın, **Hoş geldin**
  - Hediye → **Hediye animasyonu** › ilgili hediye + gönderen adı
  - Mod önerisi ve oylama → **Ruh hali** butonları (kazananı siz seçersiniz, sahte sayaç yok)
- **Test / simülasyon** bölümünü yayında kullanmayın: ekranda "TEST" yazar.

## D. Bağlantı koparsa
| Durum | Ne olur | Sizin yapacağınız |
|---|---|---|
| Wi-Fi kısa süre gider | Sahne çalışmaya devam eder. Telefon 1–30 sn arası artan aralıklarla kendi kendine yeniden bağlanır. Kopukken basılan komutlar bekletilir ve bağlantı gelince iletilir (60 sn'den eskiler atılır) | Hiçbir şey. Panel "yeniden bağlanıyor…" gösterir |
| `telefon-yayini.cmd` penceresi kapandı | Sahne çalışır, komut gitmez | Dosyayı tekrar açın. Telefon kendiliğinden bağlanır |
| Safari'den çıkıp geri döndünüz | Dönünce hemen yeniden bağlanır | Ses kesildiyse sahneye bir kez dokunun |
| TikTok yayını koptu | TikTok'un kendi yeniden bağlanma ekranı | TikTok'tan yeniden başlatın |

## E. Görüntü formatı
Sahne **1080×1920 (9:16)** kompozisyonla çizilir. iPhone ekranı daha uzun (≈19,5:9) olduğu için siyah şerit bırakılmaz: kompozisyon ortada durur, duvar ve zemin üst ve alt boşluğu doldurur. TikTok yayın görüntüsünü kendi çözünürlüğüne ölçekler. İsterseniz `?letterbox=1` ekleyerek şeritli tam 9:16 görüntüye dönebilirsiniz.

## F. Bu bilgisayarda yapılan testler (5 Aralık 2026)
Sahne ve panel farklı adreslerden açıldı. Böylece aynı tarayıcının kendi iç kanalı devre dışı kaldı ve iletişim yalnızca röleden geçti.
| Test | Sonuç |
|---|---|
| Panel → röle → sahne: mod değiştirme (İlk Kar) | ✅ |
| Türkçe karakterli takipçi adı ("Hoş geldin Şükrü_Çağlayan!") | ✅ TEST etiketi yok, kaynak "manuel" |
| Röle durdurulunca sahne çalışmaya devam ediyor mu | ✅ animasyon ilerledi, ses açık |
| Röle yeniden başlayınca otomatik bağlanma | ✅ iki taraf ~2 sn içinde |
| Kopukken gönderilen komut | ✅ bağlantı gelince 2,5 sn içinde iletildi. İlk denemede kayboluyordu, düzeltildi |
| Anahtarsız sayfa yenileme | ✅ saklanan anahtarla bağlandı |
| Yanlış anahtar | ✅ reddedildi (401) |
| `.git`, sunucu kodu, `dist` dışarıya kapalı | ✅ 404 |
| Uzun ekran (375×812) görüntüsü | ✅ şeritsiz, kompozisyon ortada |

**Test edilmeyenler:** gerçek iPhone · iOS Safari'nin arka plan davranışı · gerçek TikTok ekran yayını · ev Wi-Fi'nizden telefonla bağlantı (test sırasında güvenlik duvarı izni istememek için röle yalnızca bu bilgisayara açıktı). Bunlar ilk denemenizde doğrulanacak.

## G. Mobil yayın desteklenmezse
Bilgisayardan TikTok LIVE Studio ile yayın: [LIVE_STUDIO_KURULUM.md](LIVE_STUDIO_KURULUM.md) (`yayin-penceresi.cmd`).
