import { requireAdmin } from "@/lib/admin-auth";
import { adminConfigured } from "@/lib/admin-auth";
import { mailConfigured } from "@/lib/email";
import { findProduct } from "@/lib/shop";
import { ago, eur0, listOrders, overview, productRows, recentEvents } from "./_lib";
import { OrderTable, RevenueChart } from "./_ui";

export const metadata = { title: "Genel bakış" };

const delta = (now: number, before: number, money = false) => {
  if (!before) return null;
  const d = now - before;
  return { up: d >= 0, text: `${d >= 0 ? "+" : "−"}${money ? eur0(Math.abs(d)) : Math.abs(d)} önceki 30 güne göre` };
};

export default async function Overview() {
  await requireAdmin();
  const [ov, open, recent, prods, events] = await Promise.all([
    overview(),
    listOrders({ status: "open" }),
    listOrders({}, 6),
    productRows(),
    recentEvents(8),
  ]);
  const toPack = open.filter((o) => o.status === "paid").length;
  const toShip = open.filter((o) => o.status === "packing").length;
  const low = prods.filter((r) => r.stock.qty != null && r.stock.qty <= 2 && r.stock.active);
  const site = ov.series.reduce((a, x) => a + x.site, 0);
  const todo: React.ReactNode[] = [];
  if (toPack) todo.push(<a href="/admin/orders/?status=paid"><b>{toPack}</b> yeni sipariş paketlenmeyi bekliyor</a>);
  if (toShip) todo.push(<a href="/admin/orders/?status=packing"><b>{toShip}</b> paket kargoya verilecek</a>);
  if (low.length) todo.push(<a href="/admin/products/"><b>{low.length}</b> üründe stok azaldı: {low.slice(0, 3).map((r) => r.p.name).join(", ")}</a>);
  if (!process.env.MOLLIE_API_KEY) todo.push(<a href="/admin/settings/">Mollie anahtarı eklenmedi, site ödeme alamıyor</a>);
  if (!mailConfigured()) todo.push(<a href="/admin/settings/">Resend bağlı değil, müşteri e-postaları gitmiyor</a>);
  if (!adminConfigured()) todo.push("Panel şifresi ayarlanmadı");

  const kpis = [
    ["Ciro", eur0(ov.revenue), delta(ov.revenue, ov.prevRevenue, true)],
    ["Sipariş", String(ov.count), delta(ov.count, ov.prevCount)],
    ["Ortalama sepet", ov.count ? eur0(ov.avg) : "–", null],
    ["Bekleyen", String(open.length), null],
  ] as const;

  return (
    <>
      <h1>{ov.count ? <>Son 30 günde {eur0(ov.revenue)} satış, {ov.count} sipariş</> : <>Son 30 günde henüz satış yok</>}</h1>
      <p className="sub">{ov.revenue ? `Cironun %${Math.round((site / ov.revenue) * 100)}'i kendi sitenden. ` : ""}Etsy siparişleri, Etsy bağlantısı kurulunca bu listeye de düşecek.</p>
      <div className="kpis">
        {kpis.map(([label, value, d]) => (
          <div className="kpi" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
            {d ? <span className={d.up ? "ok" : "warn"}>{d.text}</span> : <span>&nbsp;</span>}
          </div>
        ))}
      </div>
      <div className="grid2">
        <div className="card">
          <h2>Günlük ciro</h2>
          <div className="legend"><span><i style={{ background: "var(--site)" }} />Site</span><span><i style={{ background: "var(--etsy)" }} />Etsy</span></div>
          <RevenueChart series={ov.series} />
        </div>
        <div className="card">
          <h2>Hemen yapılacaklar</h2>
          {todo.length ? <ul className="log">{todo.map((t, i) => <li key={i}>{t}</li>)}</ul> : <p className="empty">Her şey yolunda, bekleyen iş yok.</p>}
          <h2 style={{ marginTop: 20 }}>Son hareketler</h2>
          {events.length ? (
            <ul className="log">
              {events.map((e) => (
                <li key={e.id}>
                  {e.ref ? <a href={`/admin/orders/${e.ref}/`}>{e.message}</a> : e.message} <span className="note">· {ago(e.at)}</span>
                </li>
              ))}
            </ul>
          ) : <p className="empty">Henüz hareket yok.</p>}
        </div>
      </div>
      <div className="card">
        <h2>Son siparişler</h2>
        <OrderTable orders={recent} />
      </div>
      {ov.sold.size > 0 && (
        <div className="card">
          <h2>En çok satanlar</h2>
          <table className="stack">
            <thead><tr><th>Ürün</th><th className="n">Adet</th><th className="n">Ciro</th></tr></thead>
            <tbody>
              {[...ov.sold.entries()].sort((a, b) => b[1].total - a[1].total).slice(0, 6).map(([slug, v]) => (
                <tr key={slug}><td data-l="Ürün">{findProduct(slug)?.name ?? slug}</td><td data-l="Adet" className="n">{v.qty}</td><td data-l="Ciro" className="n">{eur0(v.total)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
