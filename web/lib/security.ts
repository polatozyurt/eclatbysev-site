import "server-only";
import { logEvent, sql } from "./db";

// Small shared helpers: client IP, rate limiting, same-origin checks, security log
// and a check of the environment variables.

export function clientIp(h: Headers) {
  return h.get("cf-connecting-ip") || (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "local";
}

// Fixed-window limiter backed by the database, so it works across Worker instances.
// Returns true when the caller is over the limit. If the database is down it lets
// the request through (the route will fail on its own if it needs the database).
export async function limited(key: string, max: number, windowSec: number): Promise<boolean> {
  try {
    await sql("delete from rate_hits where at < now() - interval '1 day'");
    const rows = await sql("select count(*)::int as n from rate_hits where key = $1 and at > now() - ($2 || ' seconds')::interval", [key, String(windowSec)]);
    if (Number(rows[0]?.n) >= max) return true;
    await sql("insert into rate_hits (key) values ($1)", [key]);
    return false;
  } catch (e) {
    console.error("[rate limit]", e);
    return false;
  }
}

// Browsers always send Origin on cross-site POSTs. A request whose Origin is
// another site is refused; requests without Origin (curl, server to server) pass,
// they can't carry a visitor's cookies anyway.
export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  const allowed = new Set([new URL(req.url).origin]);
  if (process.env.SITE_URL) allowed.add(new URL(process.env.SITE_URL).origin);
  return allowed.has(origin);
}

// Suspicious events go to the events table (shown in the panel) and to the Worker log.
export async function security(message: string, ref?: string) {
  console.warn(`[security] ${message}`);
  await logEvent("security", message, ref);
}

// Reads a JSON body but refuses anything over `max` bytes.
export async function readJson(req: Request, max = 20_000): Promise<unknown | null> {
  const len = Number(req.headers.get("content-length") ?? "0");
  if (len > max) return null;
  const text = await req.text().catch(() => "");
  if (!text || text.length > max) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export type EnvProblem = { name: string; problem: string; fatal: boolean };

export function envProblems(): EnvProblem[] {
  const e = process.env;
  const out: EnvProblem[] = [];
  const prod = e.NODE_ENV === "production";
  if (!e.ADMIN_PASSWORD || e.ADMIN_PASSWORD.length < 10) out.push({ name: "ADMIN_PASSWORD", problem: "yok ya da 10 karakterden kısa (panel kapalı kalır)", fatal: false });
  if (prod && !/^postgres(ql)?:\/\//.test(e.DATABASE_URL ?? "")) out.push({ name: "DATABASE_URL", problem: "yok ya da postgres:// ile başlamıyor", fatal: true });
  if (e.MOLLIE_API_KEY && !/^(test|live)_[A-Za-z0-9]{20,}$/.test(e.MOLLIE_API_KEY) && e.MOLLIE_API_KEY !== "test_dev_mock") out.push({ name: "MOLLIE_API_KEY", problem: "test_ veya live_ biçiminde değil", fatal: true });
  if (e.MOLLIE_API_KEY?.startsWith("live_") && e.SHOP_LIVE !== "1") out.push({ name: "SHOP_LIVE", problem: "live anahtar var ama SHOP_LIVE=1 değil (ödeme kapalı)", fatal: false });
  if (prod && e.SITE_URL && !e.SITE_URL.startsWith("https://")) out.push({ name: "SITE_URL", problem: "https:// ile başlamalı", fatal: true });
  if (prod && !e.SITE_URL) out.push({ name: "SITE_URL", problem: "yok (https://eclatbysev.com olmalı)", fatal: false });
  if (prod && e.MOLLIE_API_KEY === "test_dev_mock") out.push({ name: "MOLLIE_API_KEY", problem: "geliştirme sahte anahtarı yayında", fatal: true });
  if (!e.RESEND_API_KEY) out.push({ name: "RESEND_API_KEY", problem: "yok (e-postalar gitmez)", fatal: false });
  return out;
}

let warned = false;
// Called from the money routes: logs problems once per Worker instance, returns true if a fatal one exists.
export function envBroken() {
  const p = envProblems();
  if (!warned && p.length) {
    warned = true;
    for (const x of p) console.error(`[env] ${x.name}: ${x.problem}`);
  }
  return p.some((x) => x.fatal);
}

// Common start of every state-changing JSON route: same-origin, JSON, a per-IP rate limit and a size-limited body.
// Returns the parsed body, or a Response to send straight back.
export async function guardJson(req: Request, name: string, max: number, windowSec: number): Promise<Record<string, unknown> | Response> {
  if (!sameOrigin(req)) {
    await security(`${name} başka bir siteden çağrıldı (Origin ${req.headers.get("origin")})`);
    return Response.json({ error: "forbidden" }, { status: 403 });
  }
  if (!(req.headers.get("content-type") ?? "").includes("application/json")) return Response.json({ error: "invalid" }, { status: 415 });
  const ip = clientIp(req.headers);
  if (await limited(`${name}:${ip}`, max, windowSec)) {
    await security(`${name} istek sınırı aşıldı (IP ${ip})`);
    return Response.json({ error: "slow down" }, { status: 429, headers: { "Retry-After": String(windowSec) } });
  }
  const body = await readJson(req, 10_000);
  if (!body || typeof body !== "object" || Array.isArray(body)) return Response.json({ error: "invalid" }, { status: 400 });
  return body as Record<string, unknown>;
}
