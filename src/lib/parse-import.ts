/**
 * parse-import.ts
 *
 * Lê um Buffer de arquivo .xlsx/.xls e retorna linhas validadas
 * prontas para enviar à API de Cadastro da Hotmart.
 *
 * Colunas esperadas na planilha (linha 1 = cabeçalho):
 *
 *  name*              | Nome do produto
 *  description*       | Descrição (mín. 200 caracteres)
 *  partner_url*       | URL do produto no seu site
 *  category*          | ID numérico da categoria Hotmart
 *  sub_category*      | ID numérico da subcategoria
 *  status             | ACTIVE (padrão) ou INACTIVE
 *  sku                | Código SKU
 *  cost               | Custo decimal (ex: 29.90)
 *  price              | Preço de exibição na loja (ex: 49.90)
 *  image_src*         | URL da foto principal
 *  image_id           | ID opcional da imagem
 *  weight             | Peso em kg
 *  width              | Largura em cm
 *  height             | Altura em cm
 *  length             | Comprimento em cm
 *  is_free_shipping   | true / false
 *  additional_shipping_days | Número de dias (padrão 10)
 *  content_locale     | PT_BR (padrão)
 *  author             | Autor (exibição na loja)
 *  tags               | Vírgula-separado: mais-vendidos,lancamento
 */

import ExcelJS from "exceljs";
import type { CreateProductPayload } from "./hotmart";
import { HOTMART_DEFAULTS } from "./hotmart";

export interface ImportRow {
  /** Linha original na planilha (base 2, pois linha 1 é cabeçalho) */
  rowIndex: number;
  payload: CreateProductPayload;
  /** Extras para exibição na loja — não vão para a API Hotmart */
  meta: {
    price: number;
    priceFormatted: string;
    author?: string;
    tags: string[];
    image_src: string;
  };
}

export interface ParseResult {
  rows: ImportRow[];
  errors: { rowIndex: number; message: string }[];
}

// category e sub_category têm defaults — não são mais obrigatórios na planilha
const REQUIRED = ["name", "description", "partner_url"] as const;

export async function parseImportBuffer(buffer: Buffer | ArrayBuffer): Promise<ParseResult> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer as Parameters<typeof workbook.xlsx.load>[0]);

  const sheet = workbook.worksheets[0];
  if (!sheet) throw new Error("Planilha vazia ou inválida.");

  // Lê cabeçalho da linha 1
  const headerRow = sheet.getRow(1);
  const headers: Record<string, number> = {};
  headerRow.eachCell((cell, colNum) => {
    const key = String(cell.value ?? "").trim().toLowerCase();
    if (key) headers[key] = colNum;
  });

  const rows: ImportRow[] = [];
  const errors: { rowIndex: number; message: string }[] = [];

  sheet.eachRow((row, rowIndex) => {
    if (rowIndex === 1) return; // pula cabeçalho

    function col(name: string): string {
      const idx = headers[name];
      if (!idx) return "";
      const cell = row.getCell(idx);
      // hyperlink cells
      if (cell.value && typeof cell.value === "object" && "text" in (cell.value as object)) {
        return String((cell.value as { text: string }).text ?? "").trim();
      }
      return String(cell.value ?? "").trim();
    }

    function colNum(name: string): number {
      return parseFloat(col(name)) || 0;
    }

    function colBool(name: string): boolean {
      const v = col(name).toLowerCase();
      return v === "true" || v === "1" || v === "sim" || v === "yes";
    }

    // Pula linhas completamente vazias
    if (!col("name") && !col("partner_url")) return;

    const rowErrors: string[] = [];

    // Valida obrigatórios
    for (const field of REQUIRED) {
      if (!col(field)) rowErrors.push(`Campo obrigatório ausente: "${field}"`);
    }

    const description = col("description");
    if (description && description.length < 200) {
      rowErrors.push(`"description" deve ter ≥ 200 caracteres (atual: ${description.length})`);
    }

    if (rowErrors.length > 0) {
      errors.push({ rowIndex, message: rowErrors.join(" | ") });
      return;
    }

    const imageSrc = col("image_src") || col("image_url") || col("imagem") || col("foto");
    const price = colNum("price") || colNum("preco") || colNum("preço");
    const priceFormatted = price
      ? price.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
      : "—";

    const tagsRaw = col("tags") || col("tag");
    const tags = tagsRaw
      ? tagsRaw.split(",").map((t) => t.trim()).filter(Boolean)
      : [];

    const payload: CreateProductPayload = {
      name:         col("name"),
      description,
      partner_url:  col("partner_url"),
      category:     colNum("category")     || HOTMART_DEFAULTS.category,
      sub_category: colNum("sub_category") || HOTMART_DEFAULTS.sub_category,
      status:       (col("status").toUpperCase() as "ACTIVE" | "INACTIVE") || "ACTIVE",
      content_locale: col("content_locale") || "PT_BR",
      sku:          col("sku") || undefined,
      cost:         colNum("cost") || undefined,
      is_free_shipping: colBool("is_free_shipping"),
      additional_shipping_days: colNum("additional_shipping_days") || 10,
      image: imageSrc
        ? { src: imageSrc, id: colNum("image_id") || undefined }
        : undefined,
      dimensions: {
        weight: colNum("weight") || undefined,
        width:  colNum("width")  || undefined,
        height: colNum("height") || undefined,
        length: colNum("length") || undefined,
      },
    };

    rows.push({
      rowIndex,
      payload,
      meta: {
        price,
        priceFormatted,
        author: col("author") || col("autor") || undefined,
        tags,
        image_src: imageSrc,
      },
    });
  });

  return { rows, errors };
}
