import Link from "next/link";

export default function AdminNotFound() {
  return <main className="admin-main">
    <h1>Admin page not found</h1>
    <Link href="/admin">Back to admin</Link>
  </main>;
}
