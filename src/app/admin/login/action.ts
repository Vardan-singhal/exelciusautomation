"use server";

import { redirect } from "next/navigation";
import { signIn } from "@/lib/admin/auth";
import { value } from "@/lib/admin/forms";

export async function login(form: FormData) {
  let granted = false;
  try {
    const password = form.get("password");
    granted = typeof password === "string" && await signIn(value(form, "username", 254), password);
  } catch {
    redirect("/admin/login?error=unavailable");
  }
  redirect(granted ? "/admin/dashboard" : "/admin/login?error=credentials");
}
