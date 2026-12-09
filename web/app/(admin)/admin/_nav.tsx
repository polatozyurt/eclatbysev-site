"use client";

import { usePathname } from "next/navigation";

const LINKS = [
  ["/admin/", "Genel bakış"],
  ["/admin/orders/", "Siparişler"],
  ["/admin/products/", "Ürünler ve stok"],
  ["/admin/newsletter/", "Bülten ve kupon"],
  ["/admin/settings/", "Bağlantılar"],
] as const;

export function Nav({ newOrders }: { newOrders: number }) {
  const path = usePathname();
  const here = (href: string) => (href === "/admin/" ? path === "/admin" || path === "/admin/" : path.startsWith(href.slice(0, -1)));
  return LINKS.map(([href, label]) => (
    <a key={href} className="nav" href={href} aria-current={here(href) ? "page" : undefined}>
      {label}
      {href === "/admin/orders/" && newOrders > 0 && <b aria-label={`${newOrders} yeni`}>{newOrders}</b>}
    </a>
  ));
}
