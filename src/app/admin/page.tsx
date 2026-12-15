import { redirect } from "next/navigation";
import { adminSession } from "@/lib/admin/auth";

export default async function AdminHome() {
  redirect(await adminSession() ? "/admin/dashboard" : "/admin/login");
}
