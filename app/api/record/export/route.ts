import { NextResponse } from "next/server";
import { listDrafts, setHotmartResult, countByStatus } from "@/lib/db";
import { productToHotmartPayload } from "@/lib/record-import";
import { getHotmartClient } from "@/lib/hotmart";

export const runtime = "nodejs";
export const maxDuration = 120;

/**
 * POST /api/record/export?limit=NNN
 * Exports draft products to the Hotmart API (env-configured: sandbox or prod).
 * Stores the returned ucode + builds the checkout URL.
 */
export async function POST(req: Request) {
  const url = new URL(req.url);
  const limit = Math.min(parseInt(url.searchParams.get("limit") ?? "10", 10) || 10, 250);

  let client: ReturnType<typeof getHotmartClient>;
  try {
    client = getHotmartClient();
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Credenciais ausentes." }, { status: 400 });
  }

  const env = process.env.HOTMART_ENV ?? "sandbox";
  const drafts = await listDrafts("record", limit);

  if (drafts.length === 0) {
    return NextResponse.json({ message: "Nenhum produto pendente de exportação.", results: [], counts: await countByStatus() });
  }

  const results: { id: string; title: string; status: "exported" | "error"; ucode?: string; checkoutUrl?: string; error?: string }[] = [];

  for (const row of drafts) {
    const now = Date.now();
    try {
      const payload = productToHotmartPayload(row);
      const res = await client.createProduct(payload);
      const checkoutUrl = `https://pay.hotmart.com/${res.ucode}`;
      await setHotmartResult(row.id, { ucode: res.ucode, checkoutUrl, status: "exported" }, now);
      results.push({ id: row.id, title: row.title, status: "exported", ucode: res.ucode, checkoutUrl });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(`[export] ${row.title}:`, msg);
      await setHotmartResult(row.id, { status: "error", error: msg }, now);
      results.push({ id: row.id, title: row.title, status: "error", error: msg });
    }
  }

  const exported = results.filter((r) => r.status === "exported").length;
  return NextResponse.json({
    env,
    note: env === "sandbox"
      ? "Sandbox retorna um ucode fixo de teste — links de checkout reais só em produção."
      : undefined,
    processed: results.length,
    exported,
    failed: results.length - exported,
    results,
    counts: await countByStatus(),
  });
}
