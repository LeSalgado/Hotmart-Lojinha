import { NextResponse } from "next/server";
import { listProducts, countByStatus } from "@/lib/db";
import type { Product } from "@/types";

export const runtime = "nodejs";

/**
 * GET /api/products?store=record
 * Returns the storefront-ready products from the DB.
 * Only products with a Hotmart checkout link are sellable; drafts still render
 * but their CTA points to the partner_url as a fallback.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const store = url.searchParams.get("store") ?? "record";

  const rows = await listProducts(store);

  const products: Product[] = rows.map((r) => ({
    id: r.id,
    hotmartProductId: r.hotmart_ucode ?? "",
    hotmartCheckoutUrl: r.hotmart_checkout_url ?? r.partner_url,
    title: r.title,
    author: r.author ?? undefined,
    price: r.price,
    priceFormatted: r.price_formatted,
    coverUrl: r.cover_url,
    category: r.category,
    tags: safeTags(r.tags),
    description: r.description,
    isAvailable: true,
    isFeatured: false,
  }));

  const counts = await countByStatus(store);
  return NextResponse.json({ products, counts });
}

function safeTags(json: string): string[] {
  try { const t = JSON.parse(json); return Array.isArray(t) ? t : []; } catch { return []; }
}
