/**
 * Hotmart API — Physical Products (API de Cadastro)
 *
 * Docs: https://developers.hotmart.com/docs/pt-BR/v1/physical-product/pp-product-create
 *
 * Auth endpoint : https://api-sec-vlc.hotmart.com/security/oauth/token
 *   Method      : POST
 *   Query params: grant_type=client_credentials&client_id=...&client_secret=...
 *   Header      : Authorization: Basic <base64(clientId:clientSecret)>
 *   Token expiry: ~48h (172799 s)
 *
 * Product endpoint base:
 *   Sandbox    : https://sandbox.hotmart.com
 *   Production : https://developers.hotmart.com
 */

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

import { safeFetch } from "./http";

export type HotmartEnv = "sandbox" | "production";

export interface HotmartClientConfig {
  env: HotmartEnv;
  clientId: string;
  clientSecret: string;
  /** Identificador do parceiro fornecido pela Hotmart (ex: "SALGADO_LOJINHA") */
  partnerIdentifier: string;
}

/** Token URL é independente de ambiente — sempre este domínio */
const TOKEN_URL = "https://api-sec-vlc.hotmart.com/security/oauth/token";

const PRODUCT_BASE_URLS: Record<HotmartEnv, string> = {
  sandbox:    "https://sandbox.hotmart.com",
  production: "https://developers.hotmart.com",
};

/** Valores válidos de category/sub_category para produtos físicos (SALGADO_LOJINHA) */
export const HOTMART_DEFAULTS = {
  category:    26,
  sub_category: 1,
} as const;

// ---------------------------------------------------------------------------
// Request / Response types
// ---------------------------------------------------------------------------

export interface HotmartProductImage {
  id?: number;
  src: string;
}

export interface HotmartProductDimensions {
  weight?: number; // kg
  width?: number;  // cm
  height?: number; // cm
  length?: number; // cm
}

export interface HotmartProductAddress {
  postal_code?: string;
  address_number?: string;
  address?: string;
  complement?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  country?: string;
}

export interface CreateProductPayload {
  /** URL do produto no site do parceiro — obrigatório */
  partner_url: string;
  /** Idioma do conteúdo. Ex: "PT_BR" */
  content_locale?: string;
  /** ID da subcategoria — obrigatório */
  sub_category: number;
  /** Frete grátis */
  is_free_shipping?: boolean;
  /** Nome do produto — obrigatório */
  name: string;
  /** Descrição detalhada (mín. 200 caracteres) — obrigatório */
  description: string;
  /** ID da categoria principal — obrigatório */
  category: number;
  /** Status do produto — obrigatório */
  status: "ACTIVE" | "INACTIVE";
  /** Código SKU */
  sku?: string;
  /** Custo em decimal */
  cost?: number;
  image?: HotmartProductImage;
  dimensions?: HotmartProductDimensions;
  address?: HotmartProductAddress;
  /** Dias adicionais para produção/postagem. Padrão: 10 */
  additional_shipping_days?: number;
}

/** Resposta do POST /physicalproducts/api/v1/product */
export interface CreateProductResponse {
  /** UUID único do produto criado na Hotmart */
  ucode: string;
  /** SKU cadastrado */
  sku: string;
  /** URL do produto no painel Hotmart */
  product_url: string;
}

// ---------------------------------------------------------------------------
// Token cache
// ---------------------------------------------------------------------------

interface TokenCache {
  accessToken: string;
  expiresAt: number; // epoch ms
}

// ---------------------------------------------------------------------------
// Client factory
// ---------------------------------------------------------------------------

export function createHotmartClient(config: HotmartClientConfig) {
  const productBase = PRODUCT_BASE_URLS[config.env];
  let _tokenCache: TokenCache | null = null;

  /** Basic auth header = base64(clientId:clientSecret) */
  const basicAuth = `Basic ${Buffer.from(`${config.clientId}:${config.clientSecret}`).toString("base64")}`;

  // ── Auth ──────────────────────────────────────────────────────────────────

  async function getAccessToken(): Promise<string> {
    const now = Date.now();
    if (_tokenCache && _tokenCache.expiresAt > now + 60_000) {
      return _tokenCache.accessToken;
    }

    // grant_type + credentials go as query params; Basic auth in header
    const url = new URL(TOKEN_URL);
    url.searchParams.set("grant_type",    "client_credentials");
    url.searchParams.set("client_id",     config.clientId);
    url.searchParams.set("client_secret", config.clientSecret);

    const res = await safeFetch(url.toString(), {
      method:  "POST",
      headers: {
        "Content-Type":  "application/json",
        "Authorization": basicAuth,
      },
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`[Hotmart] Auth falhou (${res.status}): ${err}`);
    }

    const data = (await res.json()) as { access_token: string; expires_in: number };
    _tokenCache = {
      accessToken: data.access_token,
      expiresAt:   now + data.expires_in * 1000,
    };
    return _tokenCache.accessToken;
  }

  async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
    const token = await getAccessToken();
    const res = await safeFetch(`${productBase}${path}`, {
      method: init?.method,
      body: init?.body as string | undefined,
      headers: {
        "Content-Type":  "application/json",
        "Authorization": `Bearer ${token}`,
        ...(init?.headers as Record<string, string> ?? {}),
      },
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`[Hotmart] ${init?.method ?? "GET"} ${path} → ${res.status}: ${err}`);
    }

    return res.json() as Promise<T>;
  }

  // ── Endpoints ─────────────────────────────────────────────────────────────

  /**
   * Exporta um produto para a Hotmart.
   * POST /physicalproducts/api/v1/product
   *
   * Retorna: { ucode (UUID), sku, product_url }
   */
  async function createProduct(product: CreateProductPayload): Promise<CreateProductResponse> {
    const body = JSON.stringify({
      product,
      partner: { identifier: config.partnerIdentifier },
    });
    return apiFetch<CreateProductResponse>("/physicalproducts/api/v1/product", {
      method: "POST",
      body,
    });
  }

  return { createProduct, getAccessToken };
}

// ---------------------------------------------------------------------------
// Singleton — lê env vars em runtime (server-side only)
// ---------------------------------------------------------------------------

let _client: ReturnType<typeof createHotmartClient> | null = null;

export function getHotmartClient(): ReturnType<typeof createHotmartClient> {
  if (_client) return _client;

  const env               = (process.env.HOTMART_ENV ?? "sandbox") as HotmartEnv;
  const clientId          = process.env.HOTMART_CLIENT_ID ?? "";
  const clientSecret      = process.env.HOTMART_CLIENT_SECRET ?? "";
  const partnerIdentifier = process.env.HOTMART_PARTNER_IDENTIFIER ?? "";

  if (!clientId || !clientSecret || !partnerIdentifier) {
    throw new Error(
      "[Hotmart] Faltam variáveis de ambiente: HOTMART_CLIENT_ID, " +
      "HOTMART_CLIENT_SECRET e/ou HOTMART_PARTNER_IDENTIFIER. " +
      "Configure o .env.local com suas credenciais Sandbox."
    );
  }

  _client = createHotmartClient({ env, clientId, clientSecret, partnerIdentifier });
  return _client;
}
