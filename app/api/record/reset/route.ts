import { NextResponse } from "next/server";
import { initDb, db } from "@/lib/db";

export const runtime = "nodejs";

/**
 * POST /api/record/reset
 * Resets all exported/error products back to 'draft' so they can be re-exported.
 * Use when switching from sandbox to production credentials.
 */
export async function POST() {
  await initDb();
  const result = await db().execute(
    `UPDATE products SET hotmart_status='draft', hotmart_ucode=NULL, hotmart_checkout_url=NULL, hotmart_error=NULL
     WHERE store_slug='record' AND (hotmart_status='exported' OR hotmart_status='error')`
  );
  const affected = result.rowsAffected ?? 0;
  return NextResponse.json({ ok: true, reset: affected });
}
