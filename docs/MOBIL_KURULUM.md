# Mobil kurulum kılavuzu (iPhone, bilgisayarsız yayın)

## 1. Uygulamayı HTTPS'te yayınla (bir kez, ücretsiz)
PWA ve service worker **HTTPS** ister. Projenin kök klasörü olduğu gibi yüklenir, derleme gerekmez. Ücretsiz seçenekler (hesap açmayı **siz** onaylarsınız):

| Seçenek | Nasıl | Not |
|---|---|---|
| **GitHub Pages** | Repo oluştur → dosyaları yükle → Settings › Pages | Ücretsiz, kalıcı. Tavsiye edilen seçenek |
| Cloudflare Pages / Netlify | Klasörü sürükle-bırak | Ücretsiz katmanlar var |

Yüklenmesi gerekmeyenler: `tools/node_modules`, `tools/`, `server/`, `tests/`, `dist/` (video ayrı paylaşılır).

## 2. iPhone'a kur
1. Safari'de linki aç → **Paylaş › Ana Ekrana Ekle**.
2. Ana ekrandaki MOOD WORLD ikonundan aç: tam ekran, adres çubuksuz.
3. **Dokun** → ses başlar (iOS, sesi yalnızca dokunuşla başlatır).
4. Önerilen ayarlar: Odak modu / Rahatsız Etme **açık** (bildirimler yayına yansımasın). Otomatik Kilit "Hiçbir zaman" (Wake Lock da çalışır ama yedek olsun). Telefon şarjda.

## 3. Yönetim seçenekleri
- **A) Tek iPhone (en basit):** Yayına başlamadan önce paneli (`/admin.html`) aç, modları ve döngü süresini ayarla, sonra yayın ekranına geç. Yayın sırasında **otomatik atmosfer döngüsü** (her 6 dk'da bir mod) ve **otomatik oylama** sahneyi canlı tutar. Sahneye dokunursan kedi gelir. ⚠️ Yayın sırasında panele geçersen izleyiciler paneli görür.
- **B) İkinci cihaz (önerilen):** Eski bir telefon/tablet kontrolcü olarak kullanılabilir. Bunun için iki cihaz arasında komut taşıyan `server/relay.mjs` çalışmalı (Node.js barındırma gerekir: ücretsiz katmanlar değişkendir, kullanmadan önce kontrol edin). Bağlantılar:
  - Yayın iPhone'u: `https://SUNUCU/index.html?relay=https://SUNUCU&key=ANAHTAR`
  - Kontrolcü: `https://SUNUCU/admin.html?relay=https://SUNUCU&key=ANAHTAR`
  - `MOOD_KEY` en az 12 karakter olmalı. Anahtarı kimseyle paylaşmayın.

## 4. Pil
30 FPS sınırı ve DPR 1.5 varsayılandır. Isınma olursa `?dpr=1` ekleyin. Sekme gizlenince çizim durur.
