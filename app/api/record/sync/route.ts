import { NextResponse } from "next/server";
import { fetchRecordCatalog, shopifyToProductUpsert } from "@/lib/record-import";
import { upsertProduct, countByStatus } from "@/lib/db";

export const runtime = "nodejs";
export const maxDuration = 60;

/**
 * POST /api/record/sync?limit=NNN
 * Pulls the Record Shopify catalog and upserts it into the local DB as drafts.
 */
export async function POST(req: Request) {
  const url = new URL(req.url);
  const limit = Math.min(parseInt(url.searchParams.get("limit") ?? "200", 10) || 200, 1000);

  let catalog;
  try {
    catalog = await fetchRecordCatalog(limit);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Falha ao buscar catálogo." }, { status: 502 });
  }

  const now = Date.now();
  let inserted = 0, updated = 0, skipped = 0;

  for (const sp of catalog) {
    const row = shopifyToProductUpsert(sp);
    if (!row.title || !row.cover_url) { skipped++; continue; }
    const res = await upsertProduct(row, now);
    if (res === "inserted") inserted++; else updated++;
  }

  const counts = await countByStatus();
  return NextResponse.json({ fetched: catalog.length, inserted, updated, skipped, counts });
}
