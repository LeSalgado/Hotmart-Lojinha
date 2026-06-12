import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { findUserById } from "@/lib/db";

export async function GET() {
  const session = await getSession();
  if (!session.userId) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  const user = await findUserById(session.userId);
  if (!user) {
    session.destroy();
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({
    authenticated: true,
    email: user.email,
    hasHotmartCredentials: !!user.hotmart_credentials_enc,
  });
}
