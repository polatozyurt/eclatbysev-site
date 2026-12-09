# Güvenlik raporu (Aralık 2026)

Kapsam: `web/` (Next.js, Cloudflare Workers). Bu sitede kullanıcı hesabı, kurs, şifre sıfırlama ve dosya yükleme **yok**; o maddeler uygulanmadı.

## Eklenenler
- Güvenlik başlıkları: HSTS (preload), CSP, X-Frame-Options DENY, nosniff, Referrer/Permissions-Policy, COOP. `/admin` ve `/api` önbelleğe alınmaz, panel `noindex`. Statik dosyalar için `public/_headers`.
- İstek sınırı (veritabanı tabanlı): checkout 10/10 dk, ödeme durumu 60/dk, panel girişi 8/15 dk (zaten vardı), sahte webhook 5/10 dk log sınırı.
- Checkout: Origin kontrolü (CSRF), JSON content-type, 20 KB gövde sınırı, ad/adres alanlarında `<>` ve kontrol karakteri reddi.
- Ödeme doğrulama: webhook gövdesine güvenilmiyor (Mollie API'den çekiliyor, zaten vardı); artık Mollie'nin bildirdiği tutar ve sipariş referansı, sunucuda hesaplanan sipariş toplamıyla eşleşmezse sipariş "ödendi" sayılmıyor.
- Şüpheli hareket kaydı (`events` tablosu, kind=security, panelde görünür): yanlış/başarılı/kilitli giriş, sahte veya tanınmayan webhook, başka siteden checkout, istek sınırı aşımı, tutar uyuşmazlığı.
- Oturum çerezi: üretimde `__Host-` önekli, HttpOnly, Secure, SameSite=Strict.
- Ortam değişkeni kontrolü (`lib/security.ts`): hatalıysa ödeme kapalı kalır, Ayarlar sayfasında görünür.
- `X-Powered-By` kapalı, tarayıcı source map'i yok.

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
