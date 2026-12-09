import { isAdmin } from "@/lib/admin-auth";
import { logEvent, sql } from "@/lib/db";

// CSV cells that start with = + - @ are read as formulas by Excel, so they get a leading quote.
const cell = (v: unknown) => {
  let t = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(t)) t = `'${t}`;
  return `"${t.replace(/"/g, '""')}"`;
};

export async function GET(req: Request) {
  if (!(await isAdmin())) return new Response("Unauthorized", { status: 401, headers: { "Cache-Control": "no-store" } });
  const all = new URL(req.url).searchParams.get("all") === "1";
  const rows = await sql(
    `select email, lang, status, consent_at, confirmed_at, unsubscribed_at from subscribers ${all ? "" : "where status = 'confirmed'"} order by created_at`,
  );
  const head = ["email", "lang", "status", "consent_at", "confirmed_at", "unsubscribed_at"];
  const iso = (v: unknown) => (v ? new Date(String(v)).toISOString() : "");
  const lines = [head.join(","), ...rows.map((r) => [r.email, r.lang, r.status, iso(r.consent_at), iso(r.confirmed_at), iso(r.unsubscribed_at)].map(cell).join(","))];
  await logEvent("security", `Abone listesi CSV olarak indirildi (${rows.length} kayıt)`);
  return new Response("﻿" + lines.join("\r\n") + "\r\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="eclat-aboneler-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
