import { COUNTRIES } from "./shop";

// Shared by checkout, the address book and the account forms.
export const str = (v: unknown, max = 120) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export const EMAIL_RE = /^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]{2,}$/;
export const normEmail = (v: unknown) => str(v, 120).toLowerCase();
export const validEmail = (e: string) => e.length <= 120 && EMAIL_RE.test(e);

export type Address = { firstName: string; lastName: string; phone: string; street: string; postal: string; city: string; country: string };

export function readAddress(raw: unknown): Address | null {
  const r = (raw ?? {}) as Record<string, unknown>;
  const a: Address = {
    firstName: str(r.firstName, 60), lastName: str(r.lastName, 60), phone: str(r.phone, 30),
    street: str(r.street), postal: str(r.postal, 12), city: str(r.city, 80), country: str(r.country, 2).toUpperCase(),
  };
  if (!a.firstName || !a.lastName || !a.street || !a.postal || !a.city) return null;
  if (/[<>\u0000-\u001f]/.test(`${a.firstName}${a.lastName}${a.street}${a.postal}${a.city}${a.phone}`)) return null;
  if (!COUNTRIES.some((x) => x.code === a.country)) return null;
  return a;
}
