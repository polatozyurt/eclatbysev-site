import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { sql } from "./db";
import { clientIp as ipOf, security } from "./security";

// One shared password (ADMIN_PASSWORD, a Cloudflare secret). The session cookie is
// signed with a key derived from it, so changing the password logs everyone out.

// __Host- makes the browser accept the cookie only over HTTPS, for this exact host, with Path=/.
const PROD = process.env.NODE_ENV === "production";
const COOKIE = PROD ? "__Host-eclat_admin" : "eclat_admin";
const DAYS = 14;
const MAX_TRIES = 8; // per IP per 15 minutes

const password = () => process.env.ADMIN_PASSWORD ?? "";
export const adminConfigured = () => password().length >= 10;

const key = () => createHash("sha256").update(`eclat-admin-session:${password()}`).digest();
const sign = (v: string) => createHmac("sha256", key()).update(v).digest("base64url");

function same(a: string, b: string) {
  const x = createHash("sha256").update(a).digest();
  const y = createHash("sha256").update(b).digest();
  return timingSafeEqual(x, y);
}

export async function isAdmin() {
  if (!adminConfigured()) return false;
  const v = (await cookies()).get(COOKIE)?.value ?? "";
  const [exp, mac] = v.split(".");
  if (!exp || !mac || Number(exp) < Date.now()) return false;
  return same(mac, sign(exp));
}

export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login/");
}

const clientIp = async () => ipOf(await headers());

export type LoginResult = { error?: "off" | "wrong" | "locked" };

export async function login(input: string): Promise<LoginResult> {
  if (!adminConfigured()) return { error: "off" };
  const ip = await clientIp();
  await sql("delete from login_attempts where at < now() - interval '1 day'");
  const [{ n }] = await sql("select count(*)::int as n from login_attempts where ip = $1 and at > now() - interval '15 minutes'", [ip]);
  if (Number(n) >= MAX_TRIES) {
    await security(`Panel girişi kilitli, çok fazla deneme (IP ${ip})`);
    return { error: "locked" };
  }
  if (!same(input, password())) {
    await sql("insert into login_attempts (ip) values ($1)", [ip]);
    await security(`Panel girişi başarısız: yanlış şifre (IP ${ip}, deneme ${Number(n) + 1}/${MAX_TRIES})`);
    return { error: "wrong" };
  }
  await sql("delete from login_attempts where ip = $1", [ip]);
  await security(`Panel girişi başarılı (IP ${ip})`);
  const exp = String(Date.now() + DAYS * 864e5);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true,
    secure: PROD,
    sameSite: "strict",
    path: "/",
    maxAge: DAYS * 86400,
  });
  return {};
}

export async function logout() {
  (await cookies()).delete(COOKIE);
}
