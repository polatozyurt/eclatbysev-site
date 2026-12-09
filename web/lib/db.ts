import "server-only";

// Orders, stock and the activity log live in Postgres: Neon in production
// (DATABASE_URL, from Neon, set as a Cloudflare secret). In local development
// without DATABASE_URL an in-process PGlite database stands in, so the shop
// and the dashboard can be tried end to end on a laptop.

type Row = Record<string, unknown>;
type Query = (text: string, params?: unknown[]) => Promise<Row[]>;

export class DbOff extends Error {}

const SCHEMA = `
create table if not exists orders (
  id serial primary key,
  ref text unique not null,
  channel text not null default 'site',
  mollie_id text unique,
  etsy_receipt_id bigint unique,
  status text not null,
  lang text not null default 'en',
  customer jsonb not null,
  items jsonb not null,
  subtotal numeric(10,2) not null,
  shipping numeric(10,2) not null,
  total numeric(10,2) not null,
  carrier text,
  tracking text,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  paid_at timestamptz,
  shipped_at timestamptz,
  confirm_sent_at timestamptz,
  ship_sent_at timestamptz
);
create index if not exists orders_created on orders (created_at desc);
create table if not exists stock (
  slug text primary key,
  qty integer,
  active boolean not null default true,
  updated_at timestamptz not null default now()
);
create table if not exists events (
  id serial primary key,
  at timestamptz not null default now(),
  kind text not null,
  ref text,
  message text not null
);
create table if not exists login_attempts (
  ip text not null,
  at timestamptz not null default now()
);
create table if not exists rate_hits (
  key text not null,
  at timestamptz not null default now()
);
create index if not exists rate_hits_key on rate_hits (key, at);
create table if not exists customers (
  id serial primary key,
  email text unique not null,
  first_name text not null default '',
  last_name text not null default '',
  pw_hash text not null,
  created_at timestamptz not null default now()
);
create table if not exists customer_sessions (
  token_hash text primary key,
  customer_id integer not null references customers(id) on delete cascade,
  expires_at timestamptz not null
);
create index if not exists customer_sessions_cust on customer_sessions (customer_id);
create table if not exists password_resets (
  token_hash text primary key,
  customer_id integer not null references customers(id) on delete cascade,
  expires_at timestamptz not null
);
create table if not exists addresses (
  id serial primary key,
  customer_id integer not null references customers(id) on delete cascade,
  first_name text not null,
  last_name text not null,
  phone text not null default '',
  street text not null,
  postal text not null,
  city text not null,
  country text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists addresses_cust on addresses (customer_id);
create table if not exists settings (
  key text primary key,
  value text not null
);
create table if not exists subscribers (
  id serial primary key,
  email text unique not null,
  lang text not null default 'en',
  status text not null default 'pending',
  confirm_token text not null,
  unsub_token text not null,
  consent_at timestamptz not null default now(),
  confirmed_at timestamptz,
  unsubscribed_at timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists coupons (
  code text primary key,
  email text unique,
  percent integer not null,
  created_at timestamptz not null default now(),
  reserved_ref text,
  reserved_at timestamptz,
  redeemed_at timestamptz,
  redeemed_ref text
);
alter table orders add column if not exists customer_id integer;
alter table orders add column if not exists discount numeric(10,2) not null default 0;
alter table orders add column if not exists coupon_code text;
`;

let ready: Promise<Query> | null = null;

async function connect(): Promise<Query> {
  const url = process.env.DATABASE_URL;
  let q: Query;
  let exec: (sql: string) => Promise<unknown>;
  if (url) {
    const { neon } = await import("@neondatabase/serverless");
    const sql = neon(url);
    q = (text, params) => sql.query(text, params ?? []) as Promise<Row[]>;
    exec = async (s) => {
      for (const stmt of s.split(";").map((x) => x.trim()).filter(Boolean)) await sql.query(stmt);
    };
  } else if (process.env.NODE_ENV !== "production") {
    // Dev only. Imported through a variable so the Cloudflare bundler never pulls it into the Worker.
    const pglite = "@electric-sql/pglite";
    const { PGlite } = (await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ pglite)) as typeof import("@electric-sql/pglite");
    const db = new PGlite(".pglite");
    q = async (text, params) => (await db.query<Row>(text, params ?? [])).rows;
    exec = (s) => db.exec(s);
  } else {
    throw new DbOff("DATABASE_URL is not set");
  }
  await exec(SCHEMA);
  return q;
}

export function db(): Promise<Query> {
  ready ??= connect().catch((e) => {
    ready = null;
    throw e;
  });
  return ready;
}

export const sql = async (text: string, params?: unknown[]) => (await db())(text, params);

export const dbConfigured = () => !!process.env.DATABASE_URL || process.env.NODE_ENV !== "production";

export async function logEvent(kind: string, message: string, ref?: string) {
  try {
    await sql("insert into events (kind, ref, message) values ($1, $2, $3)", [kind, ref ?? null, message]);
  } catch (e) {
    console.error("[events]", e);
  }
}
