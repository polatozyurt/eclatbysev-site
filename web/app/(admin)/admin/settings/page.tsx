import { adminConfigured, requireAdmin } from "@/lib/admin-auth";
import { mailConfigured } from "@/lib/email";
import { envProblems } from "@/lib/security";
import { SHOP_OPEN } from "@/lib/shop";

export const metadata = { title: "Bağlantılar" };

type Row = [name: string, ok: boolean | "warn", state: string, how: string];

export default async function Settings() {
  await requireAdmin();
  const key = process.env.MOLLIE_API_KEY ?? "";
  const live = key.startsWith("live_");
  const rows: Row[] = [
    ["Veritabanı (Neon)", !!process.env.DATABASE_URL || process.env.NODE_ENV !== "production",
      process.env.DATABASE_URL ? "Bağlı" : process.env.NODE_ENV !== "production" ? "Yerel test veritabanı" : "Bağlı değil",
      "neon.com üzerinde bir proje aç, bağlantı adresini Cloudflare → eclatbysev → Settings → Variables and Secrets içine DATABASE_URL olarak ekle."],
    ["Mollie ödemeleri", key ? (live && process.env.SHOP_LIVE !== "1" ? "warn" : true) : false,
      !key ? "Anahtar yok" : live ? (process.env.SHOP_LIVE === "1" ? "Canlı" : "Canlı anahtar var ama SHOP_LIVE=1 değil, ödeme kapalı") : "Test modu",
      "MOLLIE_API_KEY: önce test_ anahtarı. Canlıya geçerken live_ anahtarı ve SHOP_LIVE=1."],
    ["Müşteri e-postaları (Resend)", mailConfigured(), mailConfigured() ? `Gönderen: ${process.env.MAIL_FROM ?? "orders@eclatbysev.com"}` : "Bağlı değil",
      "RESEND_API_KEY ekle, eclatbysev.com alan adını Resend'de doğrula (DNS kayıtları Namecheap'e)."],
    ["Yeni sipariş bildirimi", !!process.env.ADMIN_EMAIL, process.env.ADMIN_EMAIL ? "Açık" : "Kapalı",
      "ADMIN_EMAIL: her ödenen siparişte bu adrese kısa bir e-posta gider; müşteri yanıtları da buraya gelir."],
    ["Sepet sitede görünür", SHOP_OPEN ? true : "warn", SHOP_OPEN ? "Herkese açık" : "Gizli (sadece ?cart=1 ile)",
      "Yasal sayfalar hazır olunca NEXT_PUBLIC_SHOP_OPEN=1."],
    ["Panel şifresi", adminConfigured(), adminConfigured() ? "Ayarlı" : "Yok", "ADMIN_PASSWORD, en az 10 karakter. Değiştirince tüm oturumlar kapanır."],
    ["Ortam değişkenleri kontrolü", envProblems().length ? "warn" : true,
      envProblems().length ? envProblems().map((x) => `${x.name}: ${x.problem}`).join(" · ") : "Sorun yok",
      "Eksik ya da hatalı ayar varsa ödeme güvenli şekilde kapalı kalır."],
    ["Etsy", false, "Bağlı değil", "Etsy geliştirici uygulaması onaylanınca: siparişleri çekme, stok ve takip numarası eşitleme."],
  ];
  return (
    <>
      <h1>Bağlantılar</h1>
      <p className="sub">Hepsi Cloudflare → Workers & Pages → eclatbysev → Settings → Variables and Secrets üzerinden ayarlanır; değiştirdikten sonra yeniden yayınla.</p>
      <div className="card">
        <table className="stack setup">
          <thead><tr><th>Bağlantı</th><th>Durum</th><th>Nasıl</th></tr></thead>
          <tbody>
            {rows.map(([name, ok, state, how]) => (
              <tr key={name}>
                <td data-l="Bağlantı">{name}</td>
                <td data-l="Durum" className={ok === true ? "ok" : "warn"}>{ok === true ? "✓ " : "• "}{state}</td>
                <td data-l="Nasıl" className="note">{how}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="card">
        <h2>Etsy bağlantısı</h2>
        <p>Etsy Open API v3 için etsy.com/developers adresinden bir uygulama oluşturup onay beklemen gerekiyor. Onay gelince:</p>
        <table className="stack">
          <thead><tr><th>Veri</th><th>Yön</th><th>Sıklık</th></tr></thead>
          <tbody>
            <tr><td data-l="Veri">Yeni Etsy siparişleri</td><td data-l="Yön">Etsy → Panel</td><td data-l="Sıklık">Birkaç dakikada bir</td></tr>
            <tr><td data-l="Veri">Stok miktarı</td><td data-l="Yön">Panel ⇄ Etsy</td><td data-l="Sıklık">Değişince</td></tr>
            <tr><td data-l="Veri">Kargo takip numarası</td><td data-l="Yön">Panel → Etsy</td><td data-l="Sıklık">Kargoya verince</td></tr>
          </tbody>
        </table>
      </div>
    </>
  );
}
