import { requireAdmin } from "@/lib/admin-auth";
import { newsletterSettings } from "@/lib/coupons";
import { sql } from "@/lib/db";
import { fmtTime } from "../_lib";
import { Flash } from "../_ui";
import { newsletterSettingsAction } from "../actions";

export const metadata = { title: "Bülten ve kupon" };

export default async function Newsletter({ searchParams }: PageProps<"/admin/newsletter">) {
  await requireAdmin();
  const { ok } = await searchParams;
  const s = await newsletterSettings();
  const [counts] = await sql(`select
      count(*) filter (where status = 'confirmed')::int as confirmed,
      count(*) filter (where status = 'pending')::int as pending,
      count(*) filter (where status = 'unsubscribed')::int as unsub from subscribers`);
  const [used] = await sql("select count(*)::int as given, count(redeemed_at)::int as used from coupons");
  const rows = await sql(
    `select s.email, s.lang, s.status, s.consent_at, s.confirmed_at, c.code, c.redeemed_at
       from subscribers s left join coupons c on c.email = s.email order by s.created_at desc limit 500`,
  );
  const ST: Record<string, string> = { confirmed: "Onaylı", pending: "Onay bekliyor", unsubscribed: "Ayrıldı" };
  return (
    <>
      <h1>Bülten ve kupon</h1>
      <p className="sub">
        Ziyaretçi sitede biraz gezince açılır pencere çıkar. E-posta adresi, onay kutusu işaretlenince kaydedilir; kupon kodu ancak kişi
        e-postadaki bağlantıya tıklayıp adresini onaylayınca gider (çift onay, GDPR için önerilen yöntem). Her adrese yalnızca bir kupon verilir, kod bir kez kullanılır ve ürün tutarına uygulanır (kargoya değil).
      </p>
      <Flash ok={ok} />
      <div className="cols3">
        <div className="kpi"><strong>{Number(counts.confirmed)}</strong><span>Onaylı abone</span></div>
        <div className="kpi"><strong>{Number(counts.pending)}</strong><span>Onay bekleyen</span></div>
        <div className="kpi"><strong>{Number(used.used)} / {Number(used.given)}</strong><span>Kullanılan / verilen kupon</span></div>
      </div>
      <div className="card">
        <h2>Ayarlar</h2>
        <form className="form" action={newsletterSettingsAction} style={{ maxWidth: 420 }}>
          <label className="check"><input type="checkbox" name="enabled" defaultChecked={s.enabled} /> Açılır pencere açık</label>
          <label>Kupon indirimi (%, 1-50)<input type="number" name="percent" min={1} max={50} step={1} defaultValue={s.percent} required /></label>
          <label>Pencere kaç saniye sonra çıksın (3-120)<input type="number" name="delay" min={3} max={120} step={1} defaultValue={s.delay} required /></label>
          <button className="pri">Kaydet</button>
        </form>
      </div>
      <div className="card scroll">
        <h2>Aboneler</h2>
        <p className="note">
          <a href="/admin/newsletter/export/">Onaylı aboneleri CSV indir</a> · <a href="/admin/newsletter/export/?all=1">Hepsini indir</a>
          . Pazarlama e-postası yalnızca &quot;Onaylı&quot; olanlara gönderilmeli. Son 500 kayıt gösteriliyor.
        </p>
        {rows.length === 0 ? <p className="empty">Henüz abone yok.</p> : (
          <table className="stack">
            <thead><tr><th>E-posta</th><th>Dil</th><th>Durum</th><th>Onay verdi</th><th>Kupon</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={String(r.email)}>
                  <td data-l="E-posta">{String(r.email)}</td>
                  <td data-l="Dil">{String(r.lang).toUpperCase()}</td>
                  <td data-l="Durum">{ST[String(r.status)] ?? String(r.status)}</td>
                  <td data-l="Onay verdi">{fmtTime(new Date(String(r.consent_at)))}</td>
                  <td data-l="Kupon">{r.code ? `${String(r.code)}${r.redeemed_at ? " (kullanıldı)" : ""}` : "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
