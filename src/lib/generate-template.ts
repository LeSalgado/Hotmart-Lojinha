/**
 * Gera um arquivo .xlsx de template para importação de produtos.
 * Retorna um Buffer — usado no Route Handler GET /api/import/template.
 */
import ExcelJS from "exceljs";

const COLUMNS = [
  { header: "name",                     key: "name",          width: 32, note: "Obrigatório. Nome do produto."  },
  { header: "description",              key: "description",   width: 60, note: "Obrigatório. Mín. 200 caracteres."  },
  { header: "partner_url",              key: "partner_url",   width: 40, note: "Obrigatório. URL do produto no seu site."  },
  { header: "category",                 key: "category",      width: 12, note: "Obrigatório. ID numérico da categoria Hotmart."  },
  { header: "sub_category",             key: "sub_category",  width: 14, note: "Obrigatório. ID numérico da subcategoria."  },
  { header: "status",                   key: "status",        width: 12, note: "ACTIVE ou INACTIVE. Padrão: ACTIVE."  },
  { header: "price",                    key: "price",         width: 10, note: "Preço de exibição na loja (ex: 49.90)."  },
  { header: "cost",                     key: "cost",          width: 10, note: "Custo do produto (decimal)."  },
  { header: "sku",                      key: "sku",           width: 14, note: "Código SKU (opcional)."  },
  { header: "image_src",                key: "image_src",     width: 50, note: "Obrigatório. URL da foto principal."  },
  { header: "author",                   key: "author",        width: 24, note: "Autor / criador (exibição na loja)."  },
  { header: "tags",                     key: "tags",          width: 28, note: "Vírgula-separado: mais-vendidos,lancamento"  },
  { header: "weight",                   key: "weight",        width: 10, note: "Peso em kg (ex: 0.3)."  },
  { header: "width",                    key: "width",         width: 10, note: "Largura em cm."  },
  { header: "height",                   key: "height",        width: 10, note: "Altura em cm."  },
  { header: "length",                   key: "length",        width: 10, note: "Comprimento em cm."  },
  { header: "is_free_shipping",         key: "is_free_shipping",         width: 16, note: "true ou false."  },
  { header: "additional_shipping_days", key: "additional_shipping_days", width: 22, note: "Dias de produção/postagem. Padrão: 10."  },
  { header: "content_locale",           key: "content_locale",           width: 14, note: "PT_BR (padrão)."  },
];

const EXAMPLE_ROWS = [
  {
    name:                     "Torto Arado",
    description:              "Dois irmãos e uma história de vida se entrelaçam nesta saga sobre duas irmãs negras no sertão da Bahia. Romance vencedor do Prêmio Leya 2018, aclamado pela crítica e pelo público. Uma obra que transformou o panorama da literatura brasileira contemporânea.",
    partner_url:              "https://seusite.com.br/torto-arado",
    category:                 26,
    sub_category:             1,
    status:                   "ACTIVE",
    price:                    49.90,
    cost:                     22.00,
    sku:                      "LIV-001",
    image_src:                "https://seusite.com.br/imagens/torto-arado.jpg",
    author:                   "Itamar Vieira Junior",
    tags:                     "mais-vendidos,romance",
    weight:                   0.3,
    width:                    14,
    height:                   21,
    length:                   2,
    is_free_shipping:         false,
    additional_shipping_days: 10,
    content_locale:           "PT_BR",
  },
  {
    name:                     "Olhos d'Água",
    description:              "Contos que exploram as vivências de personagens negros e periféricos com uma prosa lírica e cortante. Conceição Evaristo no auge da escrevivência — literatura que nasce da própria vida e dói com a beleza das verdades incômodas.",
    partner_url:              "https://seusite.com.br/olhos-dagua",
    category:                 26,
    sub_category:             1,
    status:                   "ACTIVE",
    price:                    39.90,
    cost:                     18.00,
    sku:                      "LIV-002",
    image_src:                "https://seusite.com.br/imagens/olhos-dagua.jpg",
    author:                   "Conceição Evaristo",
    tags:                     "mais-vendidos",
    weight:                   0.25,
    width:                    13,
    height:                   20,
    length:                   1.5,
    is_free_shipping:         false,
    additional_shipping_days: 10,
    content_locale:           "PT_BR",
  },
];

export async function generateTemplateBuffer(): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Hotmart Lojinha";

  const sheet = workbook.addWorksheet("Produtos", {
    views: [{ state: "frozen", ySplit: 1 }],
  });

  // Colunas
  sheet.columns = COLUMNS.map(({ header, key, width }) => ({ header, key, width }));

  // Estilo do cabeçalho
  const headerRow = sheet.getRow(1);
  headerRow.height = 28;
  headerRow.eachCell((cell, colIndex) => {
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFB85436" } };
    cell.font = { bold: true, color: { argb: "FFF5F1EA" }, size: 11 };
    cell.alignment = { vertical: "middle", horizontal: "center", wrapText: false };
    cell.border = {
      bottom: { style: "thin", color: { argb: "FF8B3D28" } },
    };
    // Adiciona comentário/nota em cada coluna
    const colDef = COLUMNS[colIndex - 1];
    if (colDef?.note) {
      cell.note = colDef.note;
    }
  });

  // Linhas de exemplo
  EXAMPLE_ROWS.forEach((data, i) => {
    const row = sheet.addRow(data);
    row.height = 22;
    row.eachCell((cell) => {
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: i % 2 === 0 ? "FFFFF8F5" : "FFFFFFFF" },
      };
      cell.alignment = { vertical: "middle" };
      cell.border = {
        bottom: { style: "hair", color: { argb: "FFE5DDD0" } },
      };
    });
  });

  // Linha de instruções (após os exemplos)
  const instrRow = sheet.addRow([]);
  instrRow.getCell(1).value =
    "↑ Apague as linhas de exemplo e preencha com seus produtos. " +
    "Campos obrigatórios: name, description (≥200 chars), partner_url, category, sub_category.";
  instrRow.getCell(1).font = { italic: true, color: { argb: "FF7A6F62" }, size: 10 };
  sheet.mergeCells(`A${instrRow.number}:S${instrRow.number}`);

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}
