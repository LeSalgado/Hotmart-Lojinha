/**
 * Admin layout — server component that enforces authentication.
 * Unauthenticated requests are redirected to /auth/login.
 */
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session.userId) {
    redirect("/auth/login?next=/admin");
  }
  return <>{children}</>;
}
