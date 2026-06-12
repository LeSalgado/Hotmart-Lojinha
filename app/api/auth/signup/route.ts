import { NextRequest, NextResponse } from "next/server";
import { createUser, findUserByEmail } from "@/lib/db";
import { hashPassword, validateEmail, validatePassword } from "@/lib/auth";
import { getSession } from "@/lib/session";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { email, password } = body as { email?: string; password?: string };

    const emailErr = validateEmail(email ?? "");
    if (emailErr) return NextResponse.json({ error: emailErr }, { status: 400 });

    const pwErr = validatePassword(password ?? "");
    if (pwErr) return NextResponse.json({ error: pwErr }, { status: 400 });

    const existing = await findUserByEmail(email!);
    if (existing) return NextResponse.json({ error: "E-mail já cadastrado." }, { status: 409 });

    const now = Math.floor(Date.now() / 1000);
    const id = crypto.randomUUID();
    const passwordHash = await hashPassword(password!);

    await createUser({ id, email: email!, passwordHash }, now);

    // Auto-login after signup
    const session = await getSession();
    session.userId = id;
    session.email = email!.toLowerCase().trim();
    await session.save();

    return NextResponse.json({ ok: true, email: session.email });
  } catch (err) {
    console.error("[signup]", err);
    return NextResponse.json({ error: "Erro interno. Tente novamente." }, { status: 500 });
  }
}
