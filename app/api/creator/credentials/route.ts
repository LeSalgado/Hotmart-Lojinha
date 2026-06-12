/**
 * POST /api/creator/credentials — save + validate Hotmart credentials for the logged-in creator.
 * GET  /api/creator/credentials — check if credentials exist (never returns plaintext secrets).
 *
 * Security:
 *  - Requires authenticated session (httpOnly cookie).
 *  - Credentials encrypted with AES-256-GCM before writing to DB (CWE-312).
 *  - Never returns client_secret in any response.
 */
import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { encryptString, decryptString } from "@/lib/auth";
import { findUserById, saveHotmartCredentials } from "@/lib/db";
import { safeFetch } from "@/lib/http";

const HOTMART_TOKEN_URL = "https://api-sec-vlc.hotmart.com/security/oauth/token";

async function testHotmartCredentials(clientId: string, clientSecret: string): Promise<boolean> {
  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const r = await safeFetch(
    `${HOTMART_TOKEN_URL}?grant_type=client_credentials&client_id=${encodeURIComponent(clientId)}&client_secret=${encodeURIComponent(clientSecret)}`,
    {
      method: "POST",
      headers: {
        Authorization: `Basic ${basic}`,
        "Content-Type": "application/json",
      },
    }
  );
  if (!r.ok) return false;
  const data = await r.json() as Record<string, unknown>;
  return typeof data.access_token === "string" && data.access_token.length > 0;
}

// ── GET — does this user have credentials? ─────────────────────────────────

export async function GET() {
  const session = await getSession();
  if (!session.userId) return NextResponse.json({ error: "Não autenticado." }, { status: 401 });

  const user = await findUserById(session.userId);
  if (!user) return NextResponse.json({ error: "Usuário não encontrado." }, { status: 404 });

  return NextResponse.json({
    hasCredentials: !!user.hotmart_credentials_enc,
  });
}

// ── POST — save (and test) credentials ─────────────────────────────────────

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session.userId) return NextResponse.json({ error: "Não autenticado." }, { status: 401 });

  const body = await req.json().catch(() => ({})) as {
    clientId?: string;
    clientSecret?: string;
    env?: string;
    skipTest?: boolean;
  };

  const { clientId, clientSecret, env = "sandbox", skipTest = false } = body;
  if (!clientId || !clientSecret) {
    return NextResponse.json({ error: "client_id e client_secret obrigatórios." }, { status: 400 });
  }
  if (!["sandbox", "production"].includes(env)) {
    return NextResponse.json({ error: "env deve ser 'sandbox' ou 'production'." }, { status: 400 });
  }

  // Test credentials before saving (unless explicitly skipped for offline dev)
  if (!skipTest) {
    const valid = await testHotmartCredentials(clientId, clientSecret).catch(() => false);
    if (!valid) {
      return NextResponse.json(
        { error: "Credenciais inválidas. Verifique o Client ID e Secret na Hotmart." },
        { status: 422 }
      );
    }
  }

  // Encrypt before persisting — client_secret never stored in plaintext
  const payload = JSON.stringify({ clientId, clientSecret, env });
  const enc = encryptString(payload);

  const now = Math.floor(Date.now() / 1000);
  await saveHotmartCredentials(session.userId, enc, now);

  return NextResponse.json({ ok: true, env });
}

// ── Helper: load + decrypt credentials for a user (used by export route) ───

export async function loadCreatorCredentials(
  userId: string
): Promise<{ clientId: string; clientSecret: string; env: string } | null> {
  const user = await findUserById(userId);
  if (!user?.hotmart_credentials_enc || !user.hotmart_credentials_iv || !user.hotmart_credentials_tag) {
    return null;
  }
  try {
    const plain = decryptString(user.hotmart_credentials_enc, user.hotmart_credentials_iv, user.hotmart_credentials_tag);
    return JSON.parse(plain) as { clientId: string; clientSecret: string; env: string };
  } catch {
    return null;
  }
}
