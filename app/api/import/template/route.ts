import { NextResponse } from "next/server";
import { generateTemplateBuffer } from "@/lib/generate-template";

export const runtime = "nodejs";

/** GET /api/import/template — faz download do template .xlsx */
export async function GET() {
  const buffer = await generateTemplateBuffer();
  return new NextResponse(buffer as unknown as BodyInit, {
    headers: {
      "Content-Type":        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="hotmart-lojinha-template.xlsx"',
      "Content-Length":      String(buffer.length),
    },
  });
}
