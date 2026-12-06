import { requireAdmin } from "@/lib/admin-auth";
import { STATUS, listOrders } from "../_lib";
import { OrderTable } from "../_ui";

export const metadata = { title: "Siparişler" };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function Orders({ searchParams }: PageProps<"/admin/orders">) {
  await requireAdmin();
  const sp = await searchParams;
  const f = { status: one(sp.status), q: one(sp.q), channel: one(sp.channel) };
  const orders = await listOrders(f);
  const link = (channel: string) => {
    const p = new URLSearchParams({ ...(f.status && { status: f.status }), ...(f.q && { q: f.q }), ...(channel && { channel }) });
    return `/admin/orders/${p.size ? `?${p}` : ""}`;
  };
  return (
    <>
      <h1>Siparişler</h1>
      <p className="sub">Bir siparişi açıp paketle, kargoya ver ve takip numarasını müşteriye gönder.</p>
      <div className="tools">
        <nav className="seg" aria-label="Kanal">
          {[["", "Tümü"], ["site", "Site"], ["etsy", "Etsy"]].map(([c, l]) => (
            <a key={c} className="btn" href={link(c)} aria-current={f.channel === c ? "true" : undefined}>{l}</a>
          ))}
        </nav>
        <form className="tools" style={{ margin: 0 }} action="/admin/orders/">
          {f.channel && <input type="hidden" name="channel" value={f.channel} />}
          <select name="status" defaultValue={f.status} aria-label="Durum">
            <option value="">Ödenmiş siparişler</option>
            <option value="open">Bekleyenler (yeni + paketleniyor)</option>
            {(["paid", "packing", "shipped", "delivered", "refunded"] as const).map((s) => <option key={s} value={s}>{STATUS[s].label}</option>)}
            <option value="unpaid">Ödenmemiş (yarım kalan)</option>
            <option value="all">Hepsi</option>
          </select>
          <input type="search" name="q" defaultValue={f.q} placeholder="Müşteri, sipariş no, ürün" aria-label="Siparişlerde ara" />
          <button>Filtrele</button>
        </form>
      </div>
      <div className="card">
        <OrderTable orders={orders} empty={f.q || f.status ? "Bu filtreye uyan sipariş yok." : "Henüz ödenmiş sipariş yok."} />
      </div>
    </>
  );
}
