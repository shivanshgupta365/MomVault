import Link from "next/link";
import { CreateVaultForm } from "@/components/dashboard/create-vault-form";
import { requireUser } from "@/lib/supabase/auth";

export default async function CreatePage() {
  await requireUser();

  return (
    <main className="page-shell">
      <div className="mb-6 flex items-center justify-between gap-3">
        <h1 className="display text-4xl md:text-5xl">Start Your MomVault</h1>
        <Link href="/dashboard" className="btn-secondary">
          Dashboard
        </Link>
      </div>
      <CreateVaultForm />
    </main>
  );
}
