/**
 * Local persistence — libsql (SQLite-compatible, no native build).
 *
 * Single source of truth for the storefront catalog. Designed to generalize:
 * swap the `url` for a Turso/Postgres connection in step 5 (multi-creator)
 * and the repository API below stays the same.
 */
import { createClient, type Client } from "@libsql/client";
import path from "path";

let _db: Client | null = null;

export function db(): Client {
  if (_db) return _db;
  const file = path.join(process.cwd(), "data", "lojinha.db");
  _db = createClient({ url: `file:${file}` });
  return _db;
}

let _initialized = false;

/** Lazily creates tables on first use. Idempotent. */
export async function initDb(): Promise<void> {
  if (_initialized) return;

  // ── Users ─────────────────────────────────────────────────────────────────
  await db().execute(`
    CREATE TABLE IF NOT EXISTS users (
      id                        TEXT PRIMARY KEY,
      email                     TEXT NOT NULL UNIQUE,
      password_hash             TEXT NOT NULL,
      hotmart_credentials_enc   TEXT,
      hotmart_credentials_iv    TEXT,
      hotmart_credentials_tag   TEXT,
      created_at                INTEGER NOT NULL,
      updated_at                INTEGER NOT NULL
    )
  `);

  // ── Products ────────────────────────────────────────────────────────────────
  await db().execute(`
    CREATE TABLE IF NOT EXISTS products (
      id                   TEXT PRIMARY KEY,
      store_slug           TEXT NOT NULL DEFAULT 'record',
      source               TEXT NOT NULL DEFAULT 'manual',
      source_id            TEXT,
      title                TEXT NOT NULL,
      author               TEXT,
      description          TEXT NOT NULL DEFAULT '',
      price                REAL NOT NULL DEFAULT 0,
      price_formatted      TEXT NOT NULL DEFAULT '',
      cover_url            TEXT NOT NULL DEFAULT '',
      category             TEXT NOT NULL DEFAULT 'livro',
      hotmart_category     INTEGER NOT NULL DEFAULT 26,
      hotmart_sub_category INTEGER NOT NULL DEFAULT 1,
      tags                 TEXT NOT NULL DEFAULT '[]',
      sku                  TEXT,
      weight               REAL,
      width                REAL,
      height               REAL,
      depth                REAL,
      partner_url          TEXT NOT NULL DEFAULT '',
      hotmart_ucode        TEXT,
      hotmart_checkout_url TEXT,
      hotmart_status       TEXT NOT NULL DEFAULT 'draft',
      hotmart_error        TEXT,
      created_at           INTEGER NOT NULL,
      updated_at           INTEGER NOT NULL
    )
  `);
  _initialized = true;
}

// ── User types + repository ───────────────────────────────────────────────────

export interface UserRow {
  id: string;
  email: string;
  password_hash: string;
  hotmart_credentials_enc: string | null;
  hotmart_credentials_iv: string | null;
  hotmart_credentials_tag: string | null;
  created_at: number;
  updated_at: number;
}

export async function createUser(u: { id: string; email: string; passwordHash: string }, now: number): Promise<void> {
  await initDb();
  await db().execute({
    sql: `INSERT INTO users (id, email, password_hash, created_at, updated_at) VALUES (?,?,?,?,?)`,
    args: [u.id, u.email.toLowerCase().trim(), u.passwordHash, now, now],
  });
}

export async function findUserByEmail(email: string): Promise<UserRow | null> {
  await initDb();
  const r = await db().execute({ sql: "SELECT * FROM users WHERE email = ?", args: [email.toLowerCase().trim()] });
  return r.rows.length > 0 ? (r.rows[0] as unknown as UserRow) : null;
}

export async function findUserById(id: string): Promise<UserRow | null> {
  await initDb();
  const r = await db().execute({ sql: "SELECT * FROM users WHERE id = ?", args: [id] });
  return r.rows.length > 0 ? (r.rows[0] as unknown as UserRow) : null;
}

export async function saveHotmartCredentials(
  userId: string,
  enc: { enc: string; iv: string; tag: string },
  now: number
): Promise<void> {
  await initDb();
  await db().execute({
    sql: `UPDATE users SET hotmart_credentials_enc=?, hotmart_credentials_iv=?, hotmart_credentials_tag=?, updated_at=? WHERE id=?`,
    args: [enc.enc, enc.iv, enc.tag, now, userId],
  });
}

// ── Row type ────────────────────────────────────────────────────────────────

export interface ProductRow {
  id: string;
  store_slug: string;
  source: string;
  source_id: string | null;
  title: string;
  author: string | null;
  description: string;
  price: number;
  price_formatted: string;
  cover_url: string;
  category: string;
  hotmart_category: number;
  hotmart_sub_category: number;
  tags: string;            // JSON-encoded string[]
  sku: string | null;
  weight: number | null;
  width: number | null;
  height: number | null;
  depth: number | null;   // renamed from `length`: libsql Row is array-like, so a
                          // column named `length` collides with Array.prototype.length
  partner_url: string;
  hotmart_ucode: string | null;
  hotmart_checkout_url: string | null;
  hotmart_status: "draft" | "exported" | "error";
  hotmart_error: string | null;
  created_at: number;
  updated_at: number;
}

export type ProductUpsert = Omit<ProductRow, "created_at" | "updated_at" | "hotmart_ucode" | "hotmart_checkout_url" | "hotmart_status" | "hotmart_error">;

// ── Repository ────────────────────────────────────────────────────────────────

/** Insert or update a product (keyed by id). Preserves Hotmart export fields. */
export async function upsertProduct(p: ProductUpsert, now: number): Promise<"inserted" | "updated"> {
  await initDb();
  const existing = await db().execute({ sql: "SELECT id FROM products WHERE id = ?", args: [p.id] });
  const isUpdate = existing.rows.length > 0;

  if (isUpdate) {
    await db().execute({
      sql: `UPDATE products SET
        store_slug=?, source=?, source_id=?, title=?, author=?, description=?,
        price=?, price_formatted=?, cover_url=?, category=?, hotmart_category=?,
        hotmart_sub_category=?, tags=?, sku=?, weight=?, width=?, height=?, depth=?,
        partner_url=?, updated_at=?
        WHERE id=?`,
      args: [
        p.store_slug, p.source, p.source_id, p.title, p.author, p.description,
        p.price, p.price_formatted, p.cover_url, p.category, p.hotmart_category,
        p.hotmart_sub_category, p.tags, p.sku, p.weight, p.width, p.height, p.depth,
        p.partner_url, now, p.id,
      ],
    });
    return "updated";
  }

  await db().execute({
    sql: `INSERT INTO products (
      id, store_slug, source, source_id, title, author, description,
      price, price_formatted, cover_url, category, hotmart_category,
      hotmart_sub_category, tags, sku, weight, width, height, depth,
      partner_url, hotmart_status, created_at, updated_at
    ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,'draft',?,?)`,
    args: [
      p.id, p.store_slug, p.source, p.source_id, p.title, p.author, p.description,
      p.price, p.price_formatted, p.cover_url, p.category, p.hotmart_category,
      p.hotmart_sub_category, p.tags, p.sku, p.weight, p.width, p.height, p.depth,
      p.partner_url, now, now,
    ],
  });
  return "inserted";
}

export async function listProducts(storeSlug = "record"): Promise<ProductRow[]> {
  await initDb();
  const r = await db().execute({
    sql: "SELECT * FROM products WHERE store_slug = ? ORDER BY created_at ASC",
    args: [storeSlug],
  });
  return r.rows as unknown as ProductRow[];
}

export async function listDrafts(storeSlug = "record", limit = 1000): Promise<ProductRow[]> {
  await initDb();
  const r = await db().execute({
    sql: "SELECT * FROM products WHERE store_slug = ? AND hotmart_status != 'exported' ORDER BY created_at ASC LIMIT ?",
    args: [storeSlug, limit],
  });
  return r.rows as unknown as ProductRow[];
}

export async function setHotmartResult(
  id: string,
  result: { ucode?: string; checkoutUrl?: string; status: "exported" | "error"; error?: string },
  now: number
): Promise<void> {
  await initDb();
  await db().execute({
    sql: `UPDATE products SET hotmart_ucode=?, hotmart_checkout_url=?, hotmart_status=?, hotmart_error=?, updated_at=? WHERE id=?`,
    args: [result.ucode ?? null, result.checkoutUrl ?? null, result.status, result.error ?? null, now, id],
  });
}

export async function countByStatus(storeSlug = "record"): Promise<{ total: number; exported: number; draft: number; error: number }> {
  await initDb();
  const r = await db().execute({
    sql: `SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN hotmart_status='exported' THEN 1 ELSE 0 END) AS exported,
      SUM(CASE WHEN hotmart_status='draft' THEN 1 ELSE 0 END) AS draft,
      SUM(CASE WHEN hotmart_status='error' THEN 1 ELSE 0 END) AS error
      FROM products WHERE store_slug = ?`,
    args: [storeSlug],
  });
  const row = r.rows[0] as Record<string, number>;
  return {
    total: Number(row.total ?? 0),
    exported: Number(row.exported ?? 0),
    draft: Number(row.draft ?? 0),
    error: Number(row.error ?? 0),
  };
}
