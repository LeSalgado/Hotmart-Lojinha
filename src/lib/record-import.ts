/**
 * Record (Editora Record) catalog importer.
 *
 * Record runs on Shopify, which exposes a clean JSON catalog at
 * /products.json (paginated). We pull it, normalize each product, and map it
 * to both our internal storefront model and the Hotmart create-product payload.
 *
 * No HTML scraping — structured JSON only.
 */
import type { ProductUpsert } from "./db";
import type { CreateProductPayload } from "./hotmart";
import { safeFetch } from "./http";

const RECORD_BASE = "https://www.record.com.br";

// Hotmart taxonomy for books (confirmed with partner: category 26, sub 1)
const HOTMART_BOOK_CATEGORY = 26;
const HOTMART_BOOK_SUBCATEGORY = 1;

// Sensible defaults for a paperback book (Record doesn't fill Shopify weight)
const BOOK_DEFAULTS = { weight: 0.35, width: 16, height: 23, depth: 3 };

// Shipping origin (required by the Hotmart API). Configurable per creator later.
export const DEFAULT_SHIPPING_ADDRESS = {
  postal_code: "20040-040",
  address_number: "200",
  address: "Rua Argentina",
  complement: "",
  neighborhood: "São Cristóvão",
  city: "Rio de Janeiro",
  state: "RJ",
  country: "BR",
};

// ── Shopify shapes (only the fields we use) ──────────────────────────────────

interface ShopifyVariant { price: string; sku: string | null; grams: number; available: boolean }
interface ShopifyImage { id: number; src: string }
interface ShopifyProduct {
  id: number;
  title: string;
  handle: string;
  body_html: string;
  vendor: string;
  product_type: string;
  tags: string[];
  variants: ShopifyVariant[];
  images: ShopifyImage[];
}

// ── Fetch ─────────────────────────────────────────────────────────────────────

/**
 * Fetches the full Record catalog, following pagination until exhausted.
 * @param maxProducts safety cap (default 1000)
 */
export async function fetchRecordCatalog(maxProducts = 1000): Promise<ShopifyProduct[]> {
  const all: ShopifyProduct[] = [];
  const PAGE_SIZE = 250;
  for (let page = 1; page <= Math.ceil(maxProducts / PAGE_SIZE); page++) {
    const res = await safeFetch(`${RECORD_BASE}/products.json?limit=${PAGE_SIZE}&page=${page}`, {
      headers: { "User-Agent": "Mozilla/5.0 (HotmartLojinha catalog import)" },
    });
    if (!res.ok) throw new Error(`Record fetch falhou (página ${page}): HTTP ${res.status}`);
    const data = (await res.json()) as { products: ShopifyProduct[] };
    if (!data.products?.length) break;
    all.push(...data.products);
    if (data.products.length < PAGE_SIZE) break; // last page
  }
  return all.slice(0, maxProducts);
}

// ── Transform helpers ────────────────────────────────────────────────────────

/** Strips HTML, decodes common entities, collapses whitespace. */
export function htmlToText(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|h[1-6]|li)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&[a-z]+;/gi, " ")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

function formatBRL(value: number): string {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/** Maps a Shopify product to our DB upsert shape. */
export function shopifyToProductUpsert(sp: ShopifyProduct, storeSlug = "record"): ProductUpsert {
  const variant = sp.variants[0];
  const price = parseFloat(variant?.price ?? "0") || 0;
  const description = htmlToText(sp.body_html ?? "");
  const cover = sp.images[0]?.src ?? "";
  const weight = variant?.grams ? variant.grams / 1000 : BOOK_DEFAULTS.weight;

  return {
    id: `record-${sp.handle}`,
    store_slug: storeSlug,
    source: "record-shopify",
    source_id: String(sp.id),
    title: sp.title,
    author: sp.vendor && sp.vendor !== "Editora Record" ? sp.vendor : null,
    description,
    price,
    price_formatted: formatBRL(price),
    cover_url: cover,
    category: "livro",
    hotmart_category: HOTMART_BOOK_CATEGORY,
    hotmart_sub_category: HOTMART_BOOK_SUBCATEGORY,
    tags: JSON.stringify(sp.tags ?? []),
    sku: variant?.sku ?? null,
    weight,
    width: BOOK_DEFAULTS.width,
    height: BOOK_DEFAULTS.height,
    depth: BOOK_DEFAULTS.depth,
    partner_url: `${RECORD_BASE}/products/${sp.handle}`,
  };
}

// ── Hotmart payload ────────────────────────────────────────────────────────────

/**
 * Builds the Hotmart create-product payload from a stored product.
 * The sandbox requires image + dimensions + address to ALL be present.
 */
export function productToHotmartPayload(p: {
  title: string;
  description: string;
  partner_url: string;
  hotmart_category: number;
  hotmart_sub_category: number;
  sku: string | null;
  price: number;
  cover_url: string;
  weight: number | null;
  width: number | null;
  height: number | null;
  depth: number | null;
}): CreateProductPayload {
  // Hotmart: description ≥ 200 chars and ≤ 3000 chars.
  // Pad short ones; truncate long ones at a word boundary.
  let description = p.description.replace(/\s+/g, " ").trim();
  if (description.length < 200) {
    description = (description + " ").repeat(Math.ceil(200 / Math.max(description.length, 1)) + 1).slice(0, 600).trim();
  }
  if (description.length > 3000) {
    description = description.slice(0, 2997) + "...";
  }

  // Hotmart rejects image URLs with query strings (?v=...). Strip them.
  const cleanCover = (p.cover_url || "").split("?")[0];

  return {
    name: p.title,
    description,
    partner_url: p.partner_url,
    category: p.hotmart_category,
    sub_category: p.hotmart_sub_category,
    status: "ACTIVE",
    content_locale: "PT_BR",
    sku: p.sku ?? undefined,
    cost: p.price,
    is_free_shipping: false,
    additional_shipping_days: 10,
    image: {
      // No id — omitting lets Hotmart treat this as a new image upload by URL.
      // Sending a fake id causes invalid_field_value on production.
      src: cleanCover || "https://www.record.com.br/favicon.ico",
    },
    dimensions: {
      // Hotmart payload field is `length`; our DB column is `depth` (renamed to
      // avoid the array-like libsql Row .length collision that sent length=26).
      weight: p.weight ?? BOOK_DEFAULTS.weight,
      width: p.width ?? BOOK_DEFAULTS.width,
      height: p.height ?? BOOK_DEFAULTS.height,
      length: p.depth ?? BOOK_DEFAULTS.depth,
    },
    address: {
      postal_code:   DEFAULT_SHIPPING_ADDRESS.postal_code,
      address_number: DEFAULT_SHIPPING_ADDRESS.address_number,
      address:       DEFAULT_SHIPPING_ADDRESS.address,
      neighborhood:  DEFAULT_SHIPPING_ADDRESS.neighborhood,
      city:          DEFAULT_SHIPPING_ADDRESS.city,
      state:         DEFAULT_SHIPPING_ADDRESS.state,
      country:       DEFAULT_SHIPPING_ADDRESS.country,
      // complement omitted — empty string causes invalid_field_value on production
    },
  };
}

