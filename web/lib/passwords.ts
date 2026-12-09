import "server-only";

// Password hashing with PBKDF2-SHA256 from Web Crypto, which runs on Cloudflare Workers
// (bcrypt/argon2 need native code). Workers cap PBKDF2 at 100,000 iterations, so that is
// what we use, with a random 16-byte salt per password. The stored string carries the
// parameters, so the cost can be raised later without breaking old hashes.

const ITER = 100_000;
const enc = new TextEncoder();

const b64 = (b: ArrayBuffer | Uint8Array) => Buffer.from(b instanceof Uint8Array ? b : new Uint8Array(b)).toString("base64url");

async function derive(password: string, salt: Uint8Array, iter: number) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password.normalize("NFKC")), "PBKDF2", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: salt as BufferSource, iterations: iter }, key, 256));
}

export async function hashPassword(password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return `pbkdf2-sha256$${ITER}$${b64(salt)}$${b64(await derive(password, salt, ITER))}`;
}

export async function verifyPassword(password: string, stored: string) {
  const [alg, iter, salt, hash] = stored.split("$");
  if (alg !== "pbkdf2-sha256" || !salt || !hash) return false;
  const n = Number(iter);
  if (!Number.isInteger(n) || n < 10_000 || n > 100_000) return false;
  const got = await derive(password, new Uint8Array(Buffer.from(salt, "base64url")), n);
  const want = new Uint8Array(Buffer.from(hash, "base64url"));
  if (got.length !== want.length) return false;
  let diff = 0;
  for (let i = 0; i < got.length; i++) diff |= got[i] ^ want[i];
  return diff === 0;
}

// Used when the email is unknown, so a login takes the same time either way.
let dummy: Promise<string> | null = null;
export const dummyVerify = async (password: string) => {
  dummy ??= hashPassword("not-a-real-password");
  await verifyPassword(password, await dummy);
};

// 10 to 200 characters; length matters more than character classes (NIST SP 800-63B).
export const PASSWORD_MIN = 10;
export const passwordOk = (p: unknown): p is string => typeof p === "string" && p.length >= PASSWORD_MIN && p.length <= 200;

export function randomToken(bytes = 32) {
  return b64(crypto.getRandomValues(new Uint8Array(bytes)));
}

export async function sha256(s: string) {
  return Buffer.from(await crypto.subtle.digest("SHA-256", enc.encode(s))).toString("hex");
}
