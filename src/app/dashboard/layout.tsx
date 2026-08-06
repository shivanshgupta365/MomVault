import Link from "next/link";
import { requireUser } from "@/lib/supabase/auth";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();

  return (
    <main className="page-shell">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-200 bg-white px-5 py-4">
        <div>
          <p className="eyebrow">MomVault Dashboard</p>
          <p className="mt-1 text-stone-700">Signed in as {user.email}</p>
        </div>
        <div className="flex items-center gap-3">
          <Link className="btn-secondary" href="/create">
            New Vault
          </Link>
          <form action="/auth/sign-out" method="post">
            <button className="btn-primary" type="submit">
              Sign Out
            </button>
          </form>
        </div>
      </header>
      {children}
    </main>
  );
}
