# Güvenlik raporu (Aralık 2026)

Kapsam: `web/` (Next.js, Cloudflare Workers). Dosya yükleme yok. Müşteri hesapları ve bülten sonradan eklendi, aşağıdaki "Müşteri hesapları ve bülten" bölümüne bakın.

## Eklenenler
- Güvenlik başlıkları: HSTS (preload), CSP, X-Frame-Options DENY, nosniff, Referrer/Permissions-Policy, COOP. `/admin` ve `/api` önbelleğe alınmaz, panel `noindex`. Statik dosyalar için `public/_headers`.
- İstek sınırı (veritabanı tabanlı): checkout 10/10 dk, ödeme durumu 60/dk, panel girişi 8/15 dk (zaten vardı), sahte webhook 5/10 dk log sınırı.
- Checkout: Origin kontrolü (CSRF), JSON content-type, 20 KB gövde sınırı, ad/adres alanlarında `<>` ve kontrol karakteri reddi.
- Ödeme doğrulama: webhook gövdesine güvenilmiyor (Mollie API'den çekiliyor, zaten vardı); artık Mollie'nin bildirdiği tutar ve sipariş referansı, sunucuda hesaplanan sipariş toplamıyla eşleşmezse sipariş "ödendi" sayılmıyor.
- Şüpheli hareket kaydı (`events` tablosu, kind=security, panelde görünür): yanlış/başarılı/kilitli giriş, sahte veya tanınmayan webhook, başka siteden checkout, istek sınırı aşımı, tutar uyuşmazlığı.
- Oturum çerezi: üretimde `__Host-` önekli, HttpOnly, Secure, SameSite=Strict.
- Ortam değişkeni kontrolü (`lib/security.ts`): hatalıysa ödeme kapalı kalır, Ayarlar sayfasında görünür.
- `X-Powered-By` kapalı, tarayıcı source map'i yok.

## Müşteri hesapları ve bülten
- Şifreler PBKDF2-SHA256 ile (Web Crypto, Workers'ta çalışır; Workers sınırı 100.000 tur), rastgele 16 baytlık tuzla hashlenir, düz şifre saklanmaz. En az 10 karakter. Hash biçimi parametre taşıdığı için ileride tur sayısı artırılabilir.
- Oturum: 256 bitlik rastgele jeton, veritabanında yalnızca SHA-256'sı. Çerez `__Host-eclat_session`, HttpOnly, Secure, SameSite=Lax (e-postadaki bağlantıdan gelince oturum kaybolmasın diye Strict değil; yazma işlemleri Origin kontrolüyle korunur).
- Giriş: IP başına 15 deneme/15 dk ve hesap başına 8 deneme/15 dk; bilinmeyen e-postada da aynı süre harcanır (zamanlama ile hesap tespiti yok); başarısız girişler güvenlik kaydında.
- Şifre sıfırlama: tek kullanımlık, 1 saat geçerli, veritabanında yalnızca hash'i; yanıt her zaman aynı (hesap var mı yok mu belli olmaz); kullanılınca tüm oturumlar kapanır.
- CSRF: tüm POST'larda Origin kontrolü + JSON content-type + istek sınırı (`guardJson`). Hesap silme şifre ister (KVKK/GDPR silme hakkı); siparişler yasal saklama için kalır ama hesaptan ayrılır.
- Bülten: çift onay (adres onaylanana kadar kupon gitmez), onay ve çıkış bağlantıları yalnızca buton gösterir, işlemi POST yapar (posta tarayıcıları bağlantıyı açıp abone edemez), honeypot alanı, IP ve adres başına sınır, kayıtlı adrese tekrar kayıtta hiçbir şey gönderilmez. CSV dışa aktarma sadece yönetici oturumuyla, formül enjeksiyonuna karşı hücre öneklemeli ve güvenlik kaydına yazılır.
- Kupon: indirim sunucuda hesaplanır, tarayıcıdan gelen tutar dikkate alınmaz; kod ödeme başlarken siparişe 2 saat rezerve edilir, ödenince kullanılmış sayılır, ödeme düşerse geri bırakılır (aynı kodla iki paralel sipariş olmaz).
- Bilinen sınır: `ad+etiket@gmail.com` gibi takma adreslerle birden fazla kupon alınabilir; küçük bir mağaza için kabul edildi.

## Zaten doğru olanlar
Parametreli sorgular, sunucuda fiyat hesabı (`priceCart`), admin sayfalarında ve Server Action'larda tek tek oturum kontrolü (Next Server Actions Origin kontrolü yapar), e-posta HTML kaçışı, JSON-LD kaçışı, tek paylaşılan şifre sabit zamanlı karşılaştırma ile (şifre saklanmıyor, bu yüzden hashleme gerekmez).

## Sizin yapmanız gerekenler
- Cloudflare → SSL/TLS: "Always Use HTTPS" aç, minimum TLS 1.2, "Full (strict)".
- Cloudflare'de `ADMIN_PASSWORD` en az 16 karakter olsun; `SITE_URL=https://eclatbysev.com` ekle.
- Mollie/Neon/Resend anahtarları sadece Cloudflare secret olarak durmalı (repoda yok, aşağıya bakın).
- Eski `netlify/` (admin API), `admin/` (yerel panel) ve `site/` klasörleri yeni sitede kullanılmıyor. Netlify sitesi kapandıktan sonra silinmesi önerilir (Netlify'daki ADMIN_USERS vb. değişkenleri de silin).

## Git geçmişi taraması
18 commit, tüm dallar: anahtar/parola/özel anahtar/bağlantı adresi kalıpları arandı, `.env`/`.pem`/`.sql` dosyası geçmişte yok. **Sızıntı bulunmadı, iptal edilmesi gereken anahtar yok.** (Not: yalnızca kalıp taraması, gitleaks değil.)

## Bağımlılıklar
`npm audit`: 4 orta seviye uyarı, hepsi `terser` kaynaklı ve yalnızca derleme zamanında çalışan `@opennextjs/cloudflare` zincirinde (çalışan siteyi etkilemiyor). Önerilen "düzeltme" paketi eski sürüme düşürüyor, bu yüzden uygulanmadı; OpenNext güncellemesi gelince yenilenmeli. Kullanılmayan paket bulunmadı.
