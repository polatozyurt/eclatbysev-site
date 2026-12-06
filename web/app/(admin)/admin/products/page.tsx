import { requireAdmin } from "@/lib/admin-auth";
import { etsyListing } from "@/lib/products";
import { CAT_TR, eur0, productRows } from "../_lib";
import { Flash } from "../_ui";
import { stockAction } from "../actions";

export const metadata = { title: "Ürünler ve stok" };

export default async function Products({ searchParams }: PageProps<"/admin/products">) {
  await requireAdmin();
  const { ok } = await searchParams;
  const rows = await productRows();
  return (
    <>
      <h1>Ürünler ve stok</h1>
      <p className="sub">
        Stok boşsa sayılmaz ve ürün hep satılabilir. Bir sayı yazarsan her site satışında düşer, 0 olunca sitede &quot;Tükendi&quot; görünür.
        Etsy bağlantısı kurulunca stok Etsy ilanıyla da eşitlenecek.
      </p>
      <Flash ok={ok} />
      <div className="card scroll">
        <table className="stack">
          <thead>
            <tr><th>Ürün</th><th>Kategori</th><th className="n">Fiyat</th><th className="n">30 gün satış</th><th className="n">Stok</th><th>Satışta</th><th /></tr>
          </thead>
          <tbody>
            {rows.map(({ p, stock, sold30 }) => {
              const form = `f-${p.slug}`;
              const out = stock.qty === 0 || !stock.active;
              return (
                <tr key={p.slug} id={p.slug}>
                  <td data-l="Ürün">
                    <div className="prod">
                      <img className="thumb" src={`/img/${p.slug}.jpg`} alt="" />
                      <span>{p.name}<br /><a className="note" href={etsyListing(p)} target="_blank" rel="noreferrer">Etsy ilanı</a></span>
                    </div>
                  </td>
                  <td data-l="Kategori">{CAT_TR[p.category]}</td>
                  <td data-l="Fiyat" className="n">{eur0(p.price)}</td>
                  <td data-l="30 gün" className="n">{sold30}</td>
                  <td data-l="Stok" className="n">
                    <input form={form} className="stock" name="qty" type="number" min={0} max={9999} inputMode="numeric"
                      defaultValue={stock.qty ?? ""} placeholder="—" aria-label={`${p.name} stok`} />
                    {out && <div className="note warn">{stock.active ? "Tükendi" : "Kapalı"}</div>}
                  </td>
                  <td data-l="Satışta" className="switch">
                    <input form={form} type="checkbox" name="active" defaultChecked={stock.active} aria-label={`${p.name} sitede satışta`} />
                  </td>
                  <td data-l="">
                    <form id={form} action={stockAction}><input type="hidden" name="slug" value={p.slug} /><button>Kaydet</button></form>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="note">Fiyat, ad ve fotoğraf şimdilik sitenin kodunda; değiştirmek istersen bana yazman yeterli. Etsy bağlantısıyla birlikte buradan düzenlenebilir olacak.</p>
    </>
  );
}
