import type { Order, Status } from "@/lib/orders";
import { STATUS, ago, eur0, eur2, fmtDate } from "./_lib";

export const StatusTag = ({ s }: { s: Status }) => (
  <span className="st" style={{ "--c": STATUS[s].color } as React.CSSProperties}>{STATUS[s].label}</span>
);
export const ChannelTag = ({ c }: { c: "site" | "etsy" }) => <span className={`ch ${c}`}>{c === "site" ? "Site" : "Etsy"}</span>;

export function Flash({ ok }: { ok?: string | string[] }) {
  const msg = Array.isArray(ok) ? ok[0] : ok;
  if (!msg) return null;
  const bad = /yapılamadı|gönderilemedi|kargolanamaz|seç|bağlı değil|Önce/.test(msg);
  return <div className={`flash${bad ? " err" : ""}`} role="status">{msg}</div>;
}

const itemsText = (o: Order) => o.items.map((i) => `${i.name}${i.qty > 1 ? ` × ${i.qty}` : ""}`).join(", ");

export function OrderTable({ orders, empty = "Henüz sipariş yok." }: { orders: Order[]; empty?: string }) {
  if (!orders.length) return <p className="empty">{empty}</p>;
  return (
    <table className="stack">
      <thead>
        <tr><th>Sipariş</th><th>Tarih</th><th>Kanal</th><th>Müşteri</th><th>Ürünler</th><th className="n">Tutar</th><th>Durum</th></tr>
      </thead>
      <tbody>
        {orders.map((o) => (
          <tr key={o.id}>
            <td data-l="Sipariş"><a href={`/admin/orders/${o.ref}/`}>{o.ref}</a></td>
            <td data-l="Tarih" title={(o.paidAt ?? o.createdAt).toISOString()}>{ago(o.paidAt ?? o.createdAt)}</td>
            <td data-l="Kanal"><ChannelTag c={o.channel} /></td>
            <td data-l="Müşteri">{o.customer.firstName} {o.customer.lastName}</td>
            <td data-l="Ürünler">{itemsText(o)}</td>
            <td data-l="Tutar" className="n">{eur2(o.total)}</td>
            <td data-l="Durum"><StatusTag s={o.status} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// Daily revenue, one stacked bar per day (site under Etsy). Drawn in a fixed
// viewBox that scales with the card; each bar has a native tooltip.
export function RevenueChart({ series }: { series: { d: Date; site: number; etsy: number }[] }) {
  const W = 720, H = 240, pl = 48, pb = 26, pt = 10;
  const max = Math.max(...series.map((x) => x.site + x.etsy), 50);
  const top = Math.ceil(max / 50) * 50;
  const y = (v: number) => H - pb - (v / top) * (H - pb - pt);
  const bw = (W - pl) / series.length;
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Son 30 günün günlük cirosu, kanala göre">
      {[0, top / 2, top].map((t) => (
        <g key={t}>
          <line x1={pl} x2={W} y1={y(t)} y2={y(t)} stroke="var(--line)" />
          <text x={pl - 8} y={y(t) + 4} textAnchor="end" fontSize="12" fill="var(--mute)">{eur0(t)}</text>
        </g>
      ))}
      {series.map((x, i) => {
        const X = pl + i * bw + bw * 0.18, w = bw * 0.64;
        return (
          <g key={i}>
            <title>{`${fmtDate(x.d)}: site ${eur0(x.site)}, Etsy ${eur0(x.etsy)}`}</title>
            {x.site > 0 && <rect x={X} y={y(x.site)} width={w} height={H - pb - y(x.site)} fill="var(--site)" rx="2" />}
            {x.etsy > 0 && <rect x={X} y={y(x.site + x.etsy)} width={w} height={y(x.site) - y(x.site + x.etsy)} fill="var(--etsy)" rx="2" />}
            <rect x={pl + i * bw} y={pt} width={bw} height={H - pb - pt} fill="transparent" />
            {(i % 5 === 0 && i < series.length - 3) || i === series.length - 1 && (
              <text x={i === series.length - 1 ? W : X + w / 2} y={H - 8} textAnchor={i === series.length - 1 ? "end" : "middle"} fontSize="12" fill="var(--mute)">{fmtDate(x.d)}</text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
