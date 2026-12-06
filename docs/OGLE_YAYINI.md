# ☀️ Öğlen Yayını (DAY MODE)

Gece yayını aynen duruyor: 30 gece modu, oda sahnesi, 1–5 gece listesi değişmedi.
Öğlen yayını onun yanına eklenen ayrı bir 5'li listedir.

| # | Mod | Sahne | Ses (hepsi kodla üretilir, telifsiz) |
|---|-----|-------|------|
| 1 | Kahve Molası (`kafe`) | güneşli kafe, kemerli pencere, sokak, espresso buharı | lo-fi ritim, piyano, hafif kafe uğultusu, mırıltı |
| 2 | Okyanus Kaçamağı (`okyanus`) | ufuk, dalgalar, yelkenli, kumsal, palmiye, martılar | okyanus (≈9 sn dalga), rüzgâr, ambient, kuş |
| 3 | Zen Bahçesi (`zen`) | dağlar, bambu çit, çiçekli ağaç, taş fener, koi havuzu, bambu oluk, kelebekler | su (dere + damla), kuş, ambient, seyrek piyano |
| 4 | Odak Odası (`calisma`) | modern oda, gündüz şehir manzarası, kitaplık, dizüstü, dijital saat | piyano, hafif şehir |
| 5 | Bulut Rüyası (`bulut`) | pastel gökyüzü, akan bulutlar, sıcak hava balonları, gökkuşağı | ambient pad, seyrek piyano, rüzgâr |

## Gece / gündüz geçişi
- **Otomatik (varsayılan):** Türkiye saatiyle (Europe/Istanbul) **12.00–17.00** öğlen modları, geri kalan saatler gece modları.
  Telefonun saat dilimi farklı olsa bile Türkiye saati kullanılır.
- Geçiş yalnızca **12.00 ve 17.00**'de olur. Arada panelden elle seçtiğiniz mod korunur.
- Her dönem kendi son modunu hatırlar: 17.00'de gece yayını kaldığı moddan devam eder.
- Panelin sağ sütununda **🕛 Gece / gündüz** düğmeleri var: `Otomatik`, `☀️ Gündüz`, `🌙 Gece`. Gündüz ya da gece seçilirse o dönem sabitlenir.
- URL ile de seçilebilir: `?period=day`, `?period=night`, `?period=auto`.
- Sahne değişirken 1,2 saniyelik yumuşak bir perde geçişi olur (gündüze açık renk, geceye koyu).

## Modlar arası geçiş
- **Otomatik:** her 3 dakikada sıradaki öğlen modu. Gündüzken döngü yalnızca bu 5 mod arasında döner.
- **Elle:** panelde 1–5 hızlı düğmeleri (öğlen saatinde öğlen modlarını gösterir), klavyede 1–5, ya da mod listesindeki ☀️1–☀️5.

## İzleyici etkileşimi (gönüllü, baskısız)
- Ekrandaki ipuçları: "istersen yoruma 1–5 yaz", "Kısa bir mola: omuzlarını bırak, biraz su iç", "Sadece izlemek de yeter; yazmak zorunda değilsin."
- Geri sayım, sıralama, "hediye at" çağrısı, hediye hedefi **yok**.
- **Yorumlar TikTok'tan otomatik okunmaz** (resmî erişim yok). Yorumda gördüğünüz isteği panelden uygularsınız.
  `👋 !selam` düğmesi: karakter el sallar, kedi kalp çıkarır, sahneye özel simge yükselir.
- **Hediyeye sahneye özel animasyon** (hediyenin kendi animasyonuna ek olarak):
  kafede fincandan buhar kalpleri, okyanusta yunuslar, zen bahçesinde nilüferler ve kelebek sürüsü, odak odasında kâğıt uçaklar ve fikir ampulü, bulutta gökkuşağı ve balon.
  Teşekkür cümleleri sahneye uygundur ve sırayla döner. Pahalı hediyeye daha büyük tepki verilmez.

## Önizleme dosyaları
- `dist/gunduz/ekran-goruntuleri/`: her modun normal ve hediye anı görüntüsü (1080×1920)
- `dist/gunduz/5-mod-genel-bakis.png`
- `dist/gunduz/N-mod-demo-20sn.mp4`: her mod için 20 sn sesli demo. Beğeni, yorum ve hediye **SİMÜLE (TEST)**.
- `dist/gunduz/MOOD_WORLD_ogle_yayini_tanitim.mp4`: gece → 12.00 öğlen → 5 mod → 17.00 gece. Saatler temsilîdir.

Yeniden üretmek için (`tools/` içinde): `node render-video.mjs gunduz-shots`, `node render-video.mjs gunduz`, `node render-video.mjs gunduz-tur`.

## Test
- `npm test`: 15 test. Öğlen için: 5 mod tanımı, TR saat sınırları (11:59 / 12:00 / 16:59 / 17:00), sahne + perde + hediye + yorum çizimi, komut doğrulama.
- Tarayıcıda denendi: panelden Gündüz / Gece / Otomatik ve 1–5 düğmeleri, `!selam`, hediye.
- **Gerçek iPhone'da ve TikTok canlı yayınında denenmedi.**
