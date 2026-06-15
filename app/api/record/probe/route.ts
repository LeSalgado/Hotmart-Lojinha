/**
 * POST /api/record/probe
 * Sends a minimal hardcoded payload to Hotmart and returns the raw response.
 * Used to binary-search which field causes invalid_field_value in production.
 * DELETE THIS ROUTE before shipping to end users.
 */
import { NextRequest, NextResponse } from "next/server";
import { getHotmartClient } from "@/lib/hotmart";
import { productToHotmartPayload } from "@/lib/record-import";
import { db, initDb, type ProductRow } from "@/lib/db";
import { safeFetch } from "@/lib/http";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({})) as Record<string, unknown>;
  const variant = (body.variant as string) ?? "minimal";

  let client: ReturnType<typeof getHotmartClient>;
  try { client = getHotmartClient(); } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 400 });
  }

  const token = await client.getAccessToken();
  const env = process.env.HOTMART_ENV ?? "sandbox";
  const base = env === "production" ? "https://developers.hotmart.com" : "https://sandbox.hotmart.com";
  const partnerIdentifier = process.env.HOTMART_PARTNER_IDENTIFIER ?? "";

  // ── "real" mode: pull a product from the DB and use the REAL payload builder ──
  if (variant === "real") {
    const productId = body.productId as string;
    if (!productId) return NextResponse.json({ error: "productId required for variant=real" }, { status: 400 });
    await initDb();
    const r = await db().execute({ sql: "SELECT * FROM products WHERE id = ?", args: [productId] });
    if (r.rows.length === 0) return NextResponse.json({ error: "product not found" }, { status: 404 });
    const row = r.rows[0] as unknown as ProductRow;

    // Optional override: clamp description to N chars to test the length hypothesis
    const descClamp = body.descClamp as number | undefined;
    const product = productToHotmartPayload(row);
    if (descClamp && product.description.length > descClamp) {
      product.description = product.description.slice(0, descClamp);
    }

    const realPayload = { product, partner: { identifier: partnerIdentifier } };
    const realJson = JSON.stringify(realPayload);
    const res = await safeFetch(`${base}/physicalproducts/api/v1/product`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
      body: realJson,
    });
    const responseText = await res.text();
    return NextResponse.json({
      variant: "real",
      productId,
      descLength: product.description.length,
      status: res.status,
      ok: res.ok,
      payload: realPayload,
      response: responseText,
    });
  }

  // Build variant payloads from minimal to full
  // 200+ char description used in all probes
  const DESC200 = "Descricao de teste para a API Hotmart Physical Products. Este texto precisa ter pelo menos duzentos caracteres para ser aceito pela validacao do campo descricao. Adicionando mais texto aqui para garantir o tamanho minimo exigido pela plataforma Hotmart.";

  const VARIANTS: Record<string, object> = {
    // Absolute minimum — required fields only, no optionals
    minimal: {
      product: {
        name: "Teste Lojinha Probe",
        description: DESC200,
        partner_url: "https://www.record.com.br/products/e-isso",
        category: 26,
        sub_category: 1,
        status: "ACTIVE",
        image: { src: "https://cdn.shopify.com/s/files/1/0722/9197/5420/files/87a3f651f22ec752690f3e8605145c85.jpg" },
        dimensions: { weight: 0.35, width: 16, height: 23, length: 3 },
        address: { postal_code: "20040-040", address_number: "200", address: "Rua Argentina", neighborhood: "São Cristóvão", city: "Rio de Janeiro", state: "RJ", country: "BR" },
      },
      partner: { identifier: partnerIdentifier },
    },
    // + locale
    with_locale: {
      product: {
        name: "Teste Lojinha Probe",
        description: DESC200,
        partner_url: "https://www.record.com.br/products/e-isso",
        category: 26,
        sub_category: 1,
        status: "ACTIVE",
        content_locale: "PT_BR",
        image: { src: "https://cdn.shopify.com/s/files/1/0722/9197/5420/files/87a3f651f22ec752690f3e8605145c85.jpg" },
        dimensions: { weight: 0.35, width: 16, height: 23, length: 3 },
        address: { postal_code: "20040-040", address_number: "200", address: "Rua Argentina", neighborhood: "São Cristóvão", city: "Rio de Janeiro", state: "RJ", country: "BR" },
      },
      partner: { identifier: partnerIdentifier },
    },
    // + cost
    with_cost: {
      product: {
        name: "Teste Lojinha Probe",
        description: DESC200,
        partner_url: "https://www.record.com.br/products/e-isso",
        category: 26,
        sub_category: 1,
        status: "ACTIVE",
        content_locale: "PT_BR",
        cost: 59.9,
        image: { src: "https://cdn.shopify.com/s/files/1/0722/9197/5420/files/87a3f651f22ec752690f3e8605145c85.jpg" },
        dimensions: { weight: 0.35, width: 16, height: 23, length: 3 },
        address: { postal_code: "20040-040", address_number: "200", address: "Rua Argentina", neighborhood: "São Cristóvão", city: "Rio de Janeiro", state: "RJ", country: "BR" },
      },
      partner: { identifier: partnerIdentifier },
    },
    // + sku
    with_sku: {
      product: {
        name: "Teste Lojinha Probe",
        description: DESC200,
        partner_url: "https://www.record.com.br/products/e-isso",
        category: 26,
        sub_category: 1,
        status: "ACTIVE",
        content_locale: "PT_BR",
        cost: 59.9,
        sku: "9786557126011",
        image: { src: "https://cdn.shopify.com/s/files/1/0722/9197/5420/files/87a3f651f22ec752690f3e8605145c85.jpg" },
        dimensions: { weight: 0.35, width: 16, height: 23, length: 3 },
        address: { postal_code: "20040-040", address_number: "200", address: "Rua Argentina", neighborhood: "São Cristóvão", city: "Rio de Janeiro", state: "RJ", country: "BR" },
      },
      partner: { identifier: partnerIdentifier },
    },
    // no status field at all
    no_status: {
      product: {
        name: "Teste Lojinha Probe",
        description: DESC200,
        partner_url: "https://www.record.com.br/products/e-isso",
        category: 26,
        sub_category: 1,
        content_locale: "PT_BR",
        image: { src: "https://cdn.shopify.com/s/files/1/0722/9197/5420/files/87a3f651f22ec752690f3e8605145c85.jpg" },
        dimensions: { weight: 0.35, width: 16, height: 23, length: 3 },
        address: { postal_code: "20040-040", address_number: "200", address: "Rua Argentina", neighborhood: "São Cristóvão", city: "Rio de Janeiro", state: "RJ", country: "BR" },
      },
      partner: { identifier: partnerIdentifier },
    },
    // Try category 16 (user originally thought this was correct)
    cat16: {
      product: {
        name: "Teste Lojinha Probe",
        description: DESC200,
        partner_url: "https://www.record.com.br/products/e-isso",
        category: 16,
        sub_category: 1,
        status: "ACTIVE",
        image: { src: "https://cdn.shopify.com/s/files/1/0722/9197/5420/files/87a3f651f22ec752690f3e8605145c85.jpg" },
        dimensions: { weight: 0.35, width: 16, height: 23, length: 3 },
        address: { postal_code: "20040-040", address_number: "200", address: "Rua Argentina", neighborhood: "São Cristóvão", city: "Rio de Janeiro", state: "RJ", country: "BR" },
      },
      partner: { identifier: partnerIdentifier },
    },
    // Exact É isso! payload (real description, real price, real SKU)
    e_isso: {
      product: {
        name: "É isso!",
        description: "Quando o mundo parece caminhar rumo ao colapso, talvez a única saída seja despertar. Em É isso!, Osho apresenta o Zen como um chamado urgente à consciência — antes que seja tarde demais. À medida que crises ambientais, sociais e existenciais se acumulam em escala global, cresce a sensação de que estamos vivendo à beira de um colapso iminente. Em meio ao medo, à ansiedade e à sensação de impotência diante do futuro, Osho apresenta o Zen não como uma filosofia abstrata ou um conjunto de ensinamentos teóricos, mas como um chamado urgente para despertar.",
        partner_url: "https://www.record.com.br/products/e-isso",
        category: 26,
        sub_category: 1,
        status: "ACTIVE",
        content_locale: "PT_BR",
        cost: 59.9,
        sku: "9786557126011",
        is_free_shipping: false,
        additional_shipping_days: 10,
        image: { src: "https://cdn.shopify.com/s/files/1/0722/9197/5420/files/87a3f651f22ec752690f3e8605145c85.jpg" },
        dimensions: { weight: 0.35, width: 16, height: 23, length: 3 },
        address: { postal_code: "20040-040", address_number: "200", address: "Rua Argentina", neighborhood: "São Cristóvão", city: "Rio de Janeiro", state: "RJ", country: "BR" },
      },
      partner: { identifier: partnerIdentifier },
    },
    // Same as e_isso but with postal_code without dash (20040040)
    no_dash_cep: {
      product: {
        name: "É isso!",
        description: "Quando o mundo parece caminhar rumo ao colapso, talvez a única saída seja despertar. Em É isso!, Osho apresenta o Zen como um chamado urgente à consciência — antes que seja tarde demais. À medida que crises ambientais, sociais e existenciais se acumulam em escala global, cresce a sensação de que estamos vivendo à beira de um colapso iminente. Em meio ao medo, à ansiedade e à sensação de impotência diante do futuro, Osho apresenta o Zen não como uma filosofia abstrata.",
        partner_url: "https://www.record.com.br/products/e-isso",
        category: 26,
        sub_category: 1,
        status: "ACTIVE",
        content_locale: "PT_BR",
        cost: 59.9,
        image: { src: "https://cdn.shopify.com/s/files/1/0722/9197/5420/files/87a3f651f22ec752690f3e8605145c85.jpg" },
        dimensions: { weight: 0.35, width: 16, height: 23, length: 3 },
        address: { postal_code: "20040040", address_number: "200", address: "Rua Argentina", neighborhood: "São Cristóvão", city: "Rio de Janeiro", state: "RJ", country: "BR" },
      },
      partner: { identifier: partnerIdentifier },
    },
  };

  const payload = VARIANTS[variant];
  if (!payload) {
    return NextResponse.json({ error: `Unknown variant. Options: ${Object.keys(VARIANTS).join(", ")}` }, { status: 400 });
  }

  const payloadJson = JSON.stringify(payload);
  console.log(`[probe:${variant}] →`, payloadJson);

  const res = await safeFetch(`${base}/physicalproducts/api/v1/product`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
    body: payloadJson,
  });

  const responseText = await res.text();
  console.log(`[probe:${variant}] ← ${res.status}:`, responseText);

  return NextResponse.json({
    variant,
    status: res.status,
    ok: res.ok,
    payload,
    response: responseText,
  });
}
