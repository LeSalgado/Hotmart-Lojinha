import { NextRequest, NextResponse } from "next/server";
import { parseImportBuffer } from "@/lib/parse-import";
import { getHotmartClient } from "@/lib/hotmart";

export const runtime = "nodejs";

/**
 * POST /api/import
 *
 * Query param: ?dryRun=true  → parseia e valida sem chamar a API Hotmart.
 *
 * Recebe multipart/form-data com campo "file" (.xlsx/.xls).
 * Para cada linha válida chama POST /physicalproducts/api/v1/product.
 * Retorna: { summary, results, parseErrors }
 */
export async function POST(req: NextRequest) {
  const dryRun = req.nextUrl.searchParams.get("dryRun") === "true";

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Envie multipart/form-data com o campo 'file'." }, { status: 400 });
  }

  const file = formData.get("file") as File | null;
  if (!file) {
    return NextResponse.json({ error: "Nenhum arquivo enviado." }, { status: 400 });
  }

  const allowed = [
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.ms-excel",
  ];
  if (!allowed.includes(file.type) && !file.name.match(/\.(xlsx|xls)$/i)) {
    return NextResponse.json({ error: "Formato inválido. Envie .xlsx ou .xls." }, { status: 415 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  let parsed;
  try {
    parsed = await parseImportBuffer(buffer);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erro ao ler a planilha." },
      { status: 422 }
    );
  }

  const { rows, errors: parseErrors } = parsed;

  if (rows.length === 0) {
    return NextResponse.json({ error: "Nenhuma linha válida na planilha.", parseErrors }, { status: 422 });
  }

  // ── Dry run: apenas parseia e devolve os dados sem chamar a Hotmart ────────
  if (dryRun) {
    return NextResponse.json({
      dryRun: true,
      summary: { total: rows.length, success: 0, failed: 0, skipped: rows.length },
      parseErrors,
      results: rows.map((r) => ({
        rowIndex: r.rowIndex,
        status:   "skipped" as const,
        name:     r.payload.name,
        meta:     r.meta,
        reason:   "Dry run — planilha válida, exportação não realizada.",
      })),
    });
  }

  // ── Obtém cliente Hotmart ─────────────────────────────────────────────────
  let client: ReturnType<typeof getHotmartClient>;
  try {
    client = getHotmartClient();
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Credenciais não configuradas.";
    return NextResponse.json({
      warning: msg,
      summary: { total: rows.length, success: 0, failed: 0, skipped: rows.length },
      parseErrors,
      results: rows.map((r) => ({
        rowIndex: r.rowIndex,
        status:   "skipped" as const,
        name:     r.payload.name,
        meta:     r.meta,
        reason:   "Credenciais Hotmart não configuradas. Verifique o .env.local.",
      })),
    });
  }

  // ── Chama API para cada linha ─────────────────────────────────────────────
  type RowResult = {
    rowIndex: number;
    status: "success" | "error";
    name: string;
    meta: (typeof rows)[0]["meta"];
    ucode?: string;
    sku?: string;
    product_url?: string;
    hotmartCheckoutUrl?: string;
    error?: string;
  };

  const results: RowResult[] = [];
  let successCount = 0;
  let failCount = 0;

  for (const row of rows) {
    try {
      const res = await client.createProduct(row.payload);
      successCount++;
      results.push({
        rowIndex:           row.rowIndex,
        status:             "success",
        name:               row.payload.name,
        meta:               row.meta,
        ucode:              res.ucode,
        sku:                res.sku,
        product_url:        res.product_url,
        hotmartCheckoutUrl: `https://pay.hotmart.com/${res.ucode}`,
      });
    } catch (err) {
      failCount++;
      const raw = err instanceof Error ? err.message : "Erro desconhecido";

      // Traduz erros comuns para mensagens acionáveis
      let friendly = raw;
      if (raw.includes("403") || raw.includes("unauthorized_client")) {
        friendly = "Permissão negada (403). O parceiro SALGADO_LOJINHA não tem acesso à API de Produtos Físicos neste ambiente. Peça ao time Hotmart para liberar o scope.";
      } else if (raw.includes("invalid_field_value")) {
        friendly = "Valor inválido em algum campo (400). Verifique os IDs de category/sub_category com o time Hotmart e a descrição (mín. 200 caracteres).";
      } else if (raw.includes("401")) {
        friendly = "Token expirado ou inválido (401). Reinicie o servidor para renovar o token.";
      }

      results.push({
        rowIndex: row.rowIndex,
        status:   "error",
        name:     row.payload.name,
        meta:     row.meta,
        error:    friendly,
      });
    }
  }

  return NextResponse.json({
    summary: { total: rows.length, success: successCount, failed: failCount, skipped: 0 },
    parseErrors,
    results,
  });
}
