import { notFound } from "next/navigation";
import { GenerateActions } from "@/components/dashboard/generate-actions";
import { createServerSupabaseClient } from "@/lib/supabase/server";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function VaultGeneratePage({ params }: Props) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: vault } = await supabase
    .from("vaults")
    .select("*")
    .eq("id", id)
    .eq("user_id", user?.id)
    .maybeSingle();

  if (!vault) return notFound();

  const { data: artifacts } = await supabase
    .from("generated_artifacts")
    .select("*")
    .eq("vault_id", vault.id)
    .order("created_at", { ascending: false })
    .limit(10);

  return (
    <section className="space-y-8">
      <div>
        <p className="eyebrow">AI Generation</p>
        <h1 className="display mt-2 text-4xl">Generate Tribute Outputs</h1>
      </div>

      <GenerateActions vaultId={vault.id} />

      <section className="space-y-3">
        <h2 className="display text-3xl">Recent Artifacts</h2>
        {(artifacts || []).length === 0 ? (
          <div className="soft-card text-stone-600">No generated artifacts yet.</div>
        ) : (
          artifacts?.map((artifact) => (
            <article className="soft-card" key={artifact.id}>
              <p className="eyebrow">{artifact.artifact_type}</p>
              <p className="mt-2 whitespace-pre-line text-stone-700">{artifact.content.slice(0, 420)}...</p>
            </article>
          ))
        )}
      </section>
    </section>
  );
}
