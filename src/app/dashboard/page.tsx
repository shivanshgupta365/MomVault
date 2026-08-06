import Link from "next/link";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: vaults } = await supabase
    .from("vaults")
    .select("id,mother_name,mother_nickname,privacy_mode,created_at")
    .eq("user_id", user?.id)
    .order("created_at", { ascending: false });

  return (
    <section>
      <h1 className="display text-4xl">Your Vaults</h1>
      <p className="mt-2 text-stone-600">Create, manage, and generate tribute outputs for each vault.</p>

      <div className="mt-6 grid gap-4">
        {(vaults || []).length === 0 ? (
          <div className="soft-card">
            <p className="text-stone-600">No vaults yet. Create your first MomVault to begin.</p>
            <Link href="/create" className="btn-primary mt-4">
              Create MomVault
            </Link>
          </div>
        ) : (
          vaults?.map((vault) => (
            <article key={vault.id} className="soft-card flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="display text-2xl">{vault.mother_name}</h2>
                <p className="text-stone-600">
                  {vault.mother_nickname ? `“${vault.mother_nickname}”` : "No nickname"} · {vault.privacy_mode}
                </p>
              </div>
              <Link href={`/dashboard/vault/${vault.id}`} className="btn-secondary">
                Open
              </Link>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
