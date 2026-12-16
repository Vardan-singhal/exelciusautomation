import Link from "next/link";
import { redirect } from "next/navigation";
import { Zap } from "lucide-react";
import { adminConfigured, adminSession } from "@/lib/admin/auth";
import { login } from "./action";
import SubmitButton from "../SubmitButton";

export default async function LoginPage({ searchParams }: {
  searchParams: Promise<{ error?: string; credentials?: string }>;
}) {
  const query = await searchParams;
  let error = query.error;
  let configured = false;
  let session;
  try {
    session = await adminSession();
    if (!session) configured = await adminConfigured();
  } catch {
    error = "unavailable";
  }
  if (session) redirect("/admin/dashboard");
  return <div className="admin-login"><div className="admin-panel">
    <div className="admin-login-icon"><Zap size={26} /></div>
    <h1>Exelcius Admin</h1>
    <p>Sign in to manage the website.</p>
    {!configured && error !== "unavailable" && <p className="admin-notice admin-error">Configure MongoDB and the initial admin credentials in the server environment to sign in.</p>}
    {error && <p className="admin-notice admin-error" role="alert">{error === "unavailable" ? "The admin database is unavailable." : "Sign-in failed. Check your credentials or try again later."}</p>}
    {query.credentials === "updated" && <p className="admin-notice" role="status">Login details updated. Sign in with your updated credentials.</p>}
    <form action={login} className="admin-stack">
      <label>Username<input name="username" autoComplete="username" required maxLength={254} /></label>
      <label>Password<input name="password" type="password" autoComplete="current-password" required maxLength={512} /></label>
      <SubmitButton label="Sign in" pendingLabel="Signing in…" disabled={!configured} />
    </form>
    <Link href="/">Back to website</Link>
  </div></div>;
}
