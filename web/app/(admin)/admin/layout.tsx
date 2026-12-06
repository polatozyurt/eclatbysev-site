import type { Metadata } from "next";
import "./admin.css";
import { isAdmin } from "@/lib/admin-auth";
import { sans, serif } from "@/lib/fonts";
import { Nav } from "./_nav";
import { counts } from "./_lib";
import { logoutAction } from "./actions";

export const metadata: Metadata = {
  title: { default: "Mağaza paneli · Éclat by Sev", template: "%s · Éclat paneli" },
  robots: { index: false, follow: false },
  icons: { icon: "/img/favicon.svg" },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const authed = await isAdmin();
  const live = process.env.MOLLIE_API_KEY?.startsWith("live_") && process.env.SHOP_LIVE === "1";
  const c = authed ? await counts().catch(() => ({ paid: 0, packing: 0 })) : null;
  return (
    <html lang="tr" className={`${serif.variable} ${sans.variable}`}>
      <body>
        {authed && c ? (
          <div className="app">
            <aside className="side">
              <a className="logo" href="/admin/">Éclat by Sev<small>Mağaza paneli</small></a>
              <Nav newOrders={c.paid} />
              <div className="foot">
                <div className="mode" style={{ "--c": live ? "#7fc59b" : "#e9a26a" } as React.CSSProperties}>
                  <i />{live ? "Canlı ödemeler açık" : "Test modu: gerçek para çekilmez"}
                </div>
                <form action={logoutAction}><button>Çıkış</button></form>
              </div>
            </aside>
            <main>{children}</main>
          </div>
        ) : (
          children
        )}
      </body>
    </html>
  );
}
