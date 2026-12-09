import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { sql } from "@/lib/db";
import { CARRIERS, mailConfigured, trackingUrl } from "@/lib/email";
import { getOrder } from "@/lib/orders";
import { COUNTRIES } from "@/lib/shop";
import { eur2, fmtTime } from "../../_lib";
import { ChannelTag, Flash, StatusTag } from "../../_ui";
import { noteAction, resendConfirmationAction, setStatusAction, shipAction } from "../../actions";
import { Confirm } from "./confirm";

export async function generateMetadata({ params }: PageProps<"/admin/orders/[ref]">) {
  return { title: (await params).ref };
}

export default async function OrderPage({ params, searchParams }: PageProps<"/admin/orders/[ref]">) {
  await requireAdmin();
  const { ref } = await params;
  const o = await getOrder(decodeURIComponent(ref));
  if (!o) notFound();
  const { ok } = await searchParams;
  const events = await sql("select * from events where ref = $1 order by at desc limit 20", [o.ref]);
  const c = o.customer;
  const country = COUNTRIES.find((x) => x.code === c.country)?.nl ?? c.country;
  const url = trackingUrl(o);
  const canShip = ["paid", "packing", "shipped"].includes(o.status);

  return (
    <>
      <a className="back" href="/admin/orders/">← Siparişler</a>
      <h1>{o.ref}</h1>
      <p className="sub">
        <ChannelTag c={o.channel} /> &nbsp;<StatusTag s={o.status} /> &nbsp;· {fmtTime(o.paidAt ?? o.createdAt)}
      </p>
      <Flash ok={ok} />
      <div className="grid2">
        <div>
          <div className="card">
            <h2>Ürünler</h2>
            <table className="stack">
              <thead><tr><th>Ürün</th><th className="n">Adet</th><th className="n">Fiyat</th><th className="n">Toplam</th></tr></thead>
              <tbody>
                {o.items.map((i) => (
                  <tr key={i.slug}>
                    <td data-l="Ürün"><div className="prod"><img className="thumb" src={`/img/${i.slug}.jpg`} alt="" />{i.name}</div></td>
                    <td data-l="Adet" className="n">{i.qty}</td>
                    <td data-l="Fiyat" className="n">{eur2(i.price)}</td>
                    <td data-l="Toplam" className="n">{eur2(i.price * i.qty)}</td>
                  </tr>
                ))}
                {o.discount > 0 && <tr><td data-l="">Kupon {o.couponCode}</td><td /><td /><td data-l="İndirim" className="n">−{eur2(o.discount)}</td></tr>}
                <tr><td data-l="">Kargo</td><td /><td /><td data-l="Kargo" className="n">{o.shipping ? eur2(o.shipping) : "Ücretsiz"}</td></tr>
                <tr><td data-l=""><b>Toplam</b></td><td /><td /><td data-l="Toplam" className="n"><b>{eur2(o.total)}</b></td></tr>
              </tbody>
            </table>
          </div>

          {canShip && (
            <div className="card">
              <h2>{o.status === "shipped" ? "Kargo bilgisini düzelt" : "Kargoya ver"}</h2>
              {o.status === "paid" && (
                <form action={setStatusAction} style={{ marginBottom: 14 }}>
                  <input type="hidden" name="ref" value={o.ref} />
                  <input type="hidden" name="to" value="packing" />
                  <button>Paketlemeye başladım</button>
                </form>
              )}
              <form action={shipAction} className="form">
                <input type="hidden" name="ref" value={o.ref} />
                <div className="row">
                  <label>Kargo firması
                    <select name="carrier" defaultValue={o.carrier ?? "PostNL"}>
                      {CARRIERS.map((x) => <option key={x}>{x}</option>)}
                      <option>Diğer</option>
                    </select>
                  </label>
                  <label style={{ flex: 1 }}>Takip numarası
                    <input name="tracking" defaultValue={o.tracking ?? ""} placeholder="3SABCD1234567" autoComplete="off" />
                  </label>
                </div>
                <label className="check">
                  <input type="checkbox" name="notify" defaultChecked={!o.shipSentAt} />
                  Müşteriye kargo e-postası gönder{o.shipSentAt ? " (daha önce gönderildi)" : ""}
                </label>
                {!mailConfigured() && <p className="note warn" style={{ margin: 0 }}>Resend bağlanana kadar e-posta gitmez; takip numarası yine kaydedilir.</p>}
                <div><button className="pri">{o.status === "shipped" ? "Kaydet" : "Kargoya verildi olarak işaretle"}</button></div>
              </form>
            </div>
          )}

          <div className="card">
            <h2>Not</h2>
            <form action={noteAction} className="form">
              <input type="hidden" name="ref" value={o.ref} />
              <textarea name="note" defaultValue={o.note ?? ""} placeholder="Sadece sen görürsün: hediye notu, özel istek…" aria-label="Sipariş notu" />
              <div><button>Notu kaydet</button></div>
            </form>
          </div>
        </div>

        <div>
          <div className="card">
            <h2>Müşteri</h2>
            <dl className="dl">
              <dt>Ad</dt><dd>{c.firstName} {c.lastName}</dd>
              <dt>E-posta</dt><dd><a href={`mailto:${c.email}`}>{c.email}</a></dd>
              {c.phone && <><dt>Telefon</dt><dd>{c.phone}</dd></>}
              <dt>Adres</dt><dd>{c.street}<br />{c.postal} {c.city}<br />{country}</dd>
              <dt>Dil</dt><dd>{o.lang === "nl" ? "Felemenkçe" : "İngilizce"}</dd>
            </dl>
          </div>
          <div className="card">
            <h2>Ödeme ve kargo</h2>
            <dl className="dl">
              <dt>Ödeme</dt><dd>{o.paidAt ? `Ödendi, ${fmtTime(o.paidAt)}` : "Ödenmedi"}</dd>
              {o.mollieId && <><dt>Mollie</dt><dd>{o.mollieId} · <a href="https://my.mollie.com/dashboard" target="_blank" rel="noreferrer">panel</a></dd></>}
              {o.tracking && <><dt>Takip</dt><dd>{url ? <a href={url} target="_blank" rel="noreferrer">{o.carrier} {o.tracking}</a> : `${o.carrier ?? ""} ${o.tracking}`}</dd></>}
              {o.shippedAt && <><dt>Kargoya</dt><dd>{fmtTime(o.shippedAt)}</dd></>}
              <dt>Onay e-postası</dt><dd>{o.confirmSentAt ? fmtTime(o.confirmSentAt) : "Gönderilmedi"}</dd>
              <dt>Kargo e-postası</dt><dd>{o.shipSentAt ? fmtTime(o.shipSentAt) : "Gönderilmedi"}</dd>
            </dl>
            <div className="tools" style={{ marginTop: 14, marginBottom: 0 }}>
              {o.status === "shipped" && (
                <form action={setStatusAction}><input type="hidden" name="ref" value={o.ref} /><input type="hidden" name="to" value="delivered" /><button>Teslim edildi</button></form>
              )}
              {o.paidAt && (
                <form action={resendConfirmationAction}><input type="hidden" name="ref" value={o.ref} /><button>Onay e-postasını tekrar gönder</button></form>
              )}
              {o.paidAt && o.status !== "refunded" && (
                <Confirm action={setStatusAction} ref_={o.ref} to="refunded" label="İade edildi olarak işaretle"
                  message={`${o.ref} iade edildi olarak işaretlensin mi? Para iadesini Mollie panelinden ayrıca yapman gerekir; ürünler stoğa geri eklenir.`} />
              )}
            </div>
          </div>
          <div className="card">
            <h2>Geçmiş</h2>
            <ul className="log">
              {events.map((e) => <li key={String(e.id)}>{String(e.message)} <span className="note">· {fmtTime(new Date(e.at as string))}</span></li>)}
              <li>Sipariş oluşturuldu <span className="note">· {fmtTime(o.createdAt)}</span></li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
