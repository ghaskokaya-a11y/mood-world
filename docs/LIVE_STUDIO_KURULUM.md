# TikTok LIVE Studio ile bilgisayardan yayın: adım adım

> **Önce bilinmesi gereken:** Bilgisayardan yayında MOOD WORLD ile TikTok arasındaki bağlantı **görüntü ve ses bağlantısıdır.** LIVE Studio, MOOD WORLD penceresini yakalayıp yayına verir.
>
> TikTok'un yorumları ve hediyeleri bir uygulamaya otomatik ileten **resmî, herkese açık bir API'si yok.** Aralık 2026 araştırmasında yalnızca gayriresmî ve tersine mühendislik araçları bulundu, bunlar bilerek **kullanılmadı.** Bu yüzden yorum ve hediyelere tepkiyi siz **yönetim panelinden** tetiklersiniz.
>
> Ben TikTok hesabınıza giriş yapmadım ve yayın başlatmadım. Aşağıdaki adımların hepsini siz yapacaksınız.

## Hazırlık (bir kez)
| # | Ne yapılacak | Not |
|---|---|---|
| 1 | Hesabınızın **LIVE erişimi** olduğundan emin olun | Kaynaklara göre 18 yaş ve çoğu bölgede ~1.000 takipçi şartı var. TikTok uygulamasında **+** düğmesine basın: **LIVE** seçeneği görünüyorsa erişiminiz vardır |
| 2 | **TikTok LIVE Studio**'yu TikTok'un resmî sitesinden indirip kurun (Windows 10/11) | Yalnızca tiktok.com adresinden indirin, başka sitelerden değil |
| 3 | LIVE Studio'da TikTok hesabınızla **kendiniz** giriş yapın | Şifrenizi kimseyle (benimle de) paylaşmayın |
| 4 | LIVE Studio'da yerleşimi **Dikey (Portrait, 9:16)** yapın | MOOD WORLD 1080×1920 dikey tasarlandı |
| 5 | Kulaklık takın | Hoparlörden çıkan ses mikrofona girer ve yankı yapar |

## Her yayında
| # | Adım | Ayrıntı |
|---|---|---|
| 1 | `mood-world` klasöründeki **`yayin-penceresi.cmd`** dosyasına çift tıklayın | İki pencere açılır. **"MOOD WORLD"** sahne penceresi (solda, 9:16, imleç gizli, sesli başlar) ve **"MOOD WORLD · Yönetim"** paneli (sağda) |
| 2 | Sahnenin oynadığını ve sesin geldiğini kontrol edin | Ses gelmiyorsa sahneye bir kez tıklayın |
| 3 | LIVE Studio › **Kaynak ekle (Add Source)** › **Pencere / Uygulama yakalama** | Pencere listesinden **"MOOD WORLD"** seçin (`msedge.exe`). **"MOOD WORLD · Yönetim" penceresini seçmeyin**, panel izleyiciye görünmesin |
| 4 | Kaynağı tuvale sığdırın (sağ tık › Sığdır / Fit) | Kenarlarda siyah şerit kalırsa hafifçe büyütün |
| 5 | **Ses:** LIVE Studio ses ayarlarında **masaüstü / sistem sesini** açın | Pencere yakalama genelde **yalnızca görüntüyü** alır, sesin ayrıca eklenmesi gerekir. Ses göstergesinin yağmurla hareket ettiğini görün |
| 6 | Mikrofon: konuşacaksanız açın, sadece atmosfer yayını yapacaksanız kapatın | Seviyeyi müzikten yüksek tutun |
| 7 | Panelde ayarlayın: **otomatik döngü** (6 dk), **oylama** (3 dk), ses kanalları | Paneldeki **Test** bölümünü yayında **kullanmayın**: ekranda "TEST" etiketi çıkar |
| 8 | Yayın başlığı ve konu seçin, LIVE Studio önizlemesinde 1–2 dk izleyin | Önizlemede animasyon akıcı mı, ses var mı |
| 9 | **Yayına Geç (Go LIVE)** düğmesine **siz** basın | — |

## Yayın sırasında
| İzleyicide gördüğünüz | Panelde yapacağınız |
|---|---|
| `!kedi`, `!cay`, `!kahve`, `!yagmur` yorumu | İlgili **etkileşim** butonu |
| Mod önerisi (`!huzur`, `!ilkkar`…) | **Mod** butonları (30 mod) |
| Oylama yorumları (`!1 !2 !3`) | Oylama bitince kazananı panelden seçin. Sahte sayaç gösterilmez |
| Yeni takipçi | **Takip** + kullanıcı adı ("Hoş geldin …!") |
| Hediye | **Manuel hediye** + ad. Her hediyeye aynı sıcaklıkta teşekkür |
| Mola | **Duraklat** ("Kısa bir mola…") |

Yorumları ve hediyeleri LIVE Studio'nun kendi sohbet panelinden izleyin.

## Sorun giderme
| Sorun | Çözüm |
|---|---|
| Yakalanan pencere **siyah** | LIVE Studio'da yakalama yöntemini değiştirin ya da **Ekran yakalama** deneyin (bazı hesaplarda ilk yayınlarda kilitli olabilir). Bu tarayıcı profilinde `edge://settings/system` › donanım hızlandırmayı kapatıp pencereyi yeniden açın |
| Yayında **ses yok** | LIVE Studio'da masaüstü sesi açık mı, Windows ses karıştırıcısında Edge kısık mı? Paneldeki ana ses seviyesine bakın |
| Animasyon **donuyor** | Sahne penceresini **simge durumuna küçültmeyin.** Başka pencerelerin arkasında kalabilir, `.cmd` dosyası bunun için kısıtlamayı kapatıyor |
| Panel butonları **sahneyi etkilemiyor** | İki pencere de `yayin-penceresi.cmd` ile açılmalı. Normal Edge'de açılan panel, ayrı profildeki sahneye ulaşamaz |
| İnternet kesildi | Sahne çevrimdışı önbellekten çalışmaya devam eder. Ama TikTok yayını da internete muhtaçtır |
| Görüntü biraz bulanık | Ekranınız 1536×864 (ölçekli). Sahne penceresi ≈560×995 fiziksel piksel olur ve TikTok bunu büyütür. Daha net görüntü için Windows ekran ölçeğini %100 yapın ya da daha yüksek çözünürlüklü bir monitör kullanın |

## Yerel sürümle yayın (isteğe bağlı)
İnternet sitesinden değil bilgisayardaki kopyadan yayın için: bir terminalde `node tools/serve.mjs 5173` çalıştırın, sonra `yayin-penceresi.cmd yerel` komutunu çalıştırın.

## Henüz test edilmeyenler (dürüst durum)
- Gerçek LIVE Studio ile yakalama ve yayın **test edilmedi.** Ben TikTok hesabınıza ve LIVE Studio'ya erişemiyorum.
- LIVE Studio menü adları sürüme göre değişebilir. Yukarıdaki adımlar üçüncü taraf kılavuzlara dayanıyor, TikTok'un resmî yardım merkezinden kontrol edin.
- İlk gerçek yayından önce **kısa bir deneme yayını** önerilir.

**Kaynaklar:**
- [Livecade: LIVE Studio'da tarayıcı penceresi yakalama](https://livecade.io/docs/screen-capture/)
- [TokConnect: LIVE Studio gereksinimleri](https://tokconnect.com/guides/tiktok-live-studio/)
- [streamer.guide: TikTok LIVE şartları](https://streamer.guide/guides/how-to-go-live-on-tiktok)
- [Eklipse: LIVE Studio kurulumu](https://blog.eklipse.gg/beginner-guide-2/tiktok-live-studio-setup-guide.html)
- Gayriresmî olay API'lerinin varlığı ve resmî API olmadığı: [tik.tools](https://tik.tools/tiktok-live-api) · [TikTokLive (gayriresmî)](https://github.com/kendykim/TikTokLive)
