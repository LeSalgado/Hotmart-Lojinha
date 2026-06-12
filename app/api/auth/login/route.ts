import { NextRequest, NextResponse } from "next/server";
import { findUserByEmail } from "@/lib/db";
import { verifyPassword } from "@/lib/auth";
import { getSession } from "@/lib/session";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { email, password } = body as { email?: string; password?: string };

    if (!email || !password) {
      return NextResponse.json({ error: "E-mail e senha obrigatórios." }, { status: 400 });
    }

    const user = await findUserByEmail(email);
    // Always run bcrypt to prevent timing-based user enumeration
    const dummyHash = "$2b$12$invalidhashtopreventtimingattacksonuserenum.";
    const valid = user
      ? await verifyPassword(password, user.password_hash)
      : await verifyPassword(password, dummyHash).then(() => false);

    if (!valid) {
      return NextResponse.json({ error: "E-mail ou senha incorretos." }, { status: 401 });
    }

    const session = await getSession();
    session.userId = user!.id;
    session.email = user!.email;
    await session.save();

    return NextResponse.json({ ok: true, email: user!.email });
  } catch (err) {
    console.error("[login]", err);
    return NextResponse.json({ error: "Erro interno. Tente novamente." }, { status: 500 });
  }
}
