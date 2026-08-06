import { notFound } from "next/navigation";
import { AskBox } from "@/components/vault/ask-box";
import { MemoryGrid } from "@/components/vault/memory-grid";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Memory } from "@/lib/types";

interface Props {
  params: Promise<{ slug: string }>;
}

function latestByType(artifacts: { artifact_type: string; content: string }[], type: string) {
  return artifacts.find((artifact) => artifact.artifact_type === type)?.content;
}

export default async function VaultPublicPage({ params }: Props) {
  const { slug } = await params;
  const supabase = await createServerSupabaseClient();

  const { data: vault } = await supabase.from("vaults").select("*").eq("slug", slug).maybeSingle();
  if (!vault) return notFound();

  if (vault.privacy_mode !== "link") {
    return (
      <main className="page-shell">
        <div className="soft-card">
          <h1 className="display text-4xl">This vault is private.</h1>
          <p className="mt-3 text-stone-600">The family has not enabled public link sharing for this tribute.</p>
        </div>
      </main>
    );
  }

  const [{ data: memories }, { data: artifacts }, { data: contributors }] = await Promise.all([
    supabase.from("memories").select("*").eq("vault_id", vault.id).order("created_at", { ascending: false }),
    supabase.from("generated_artifacts").select("*").eq("vault_id", vault.id).order("created_at", { ascending: false }),
    supabase.from("contributors").select("*").eq("vault_id", vault.id).order("created_at", { ascending: true }),
  ]);

  const artifactList = artifacts || [];
  const letter = latestByType(artifactList, "letter");
  const timeline = latestByType(artifactList, "timeline");
  const qualities = latestByType(artifactList, "qualities");

  return (
    <main className="page-shell space-y-8">
      <section className="hero-panel">
        <p className="eyebrow">MomVault Tribute</p>
        <h1 className="display mt-4 text-5xl md:text-7xl">{vault.mother_name}</h1>
        {vault.mother_nickname ? <p className="mt-2 text-lg text-stone-700">“{vault.mother_nickname}”</p> : null}
        <p className="mt-5 max-w-2xl text-lg text-stone-700">{vault.short_description || "A family tribute archive"}</p>
      </section>

      <section>
        <h2 className="display mb-4 text-4xl">Message to Mom</h2>
        <article className="soft-card whitespace-pre-line text-stone-700">
          {letter || "Generate tribute letter from dashboard to display it here."}
        </article>
      </section>

      <section>
        <h2 className="display mb-4 text-4xl">Memories</h2>
        <MemoryGrid memories={(memories || []) as Memory[]} />
      </section>

      <section>
        <h2 className="display mb-4 text-4xl">Timeline</h2>
        <article className="soft-card whitespace-pre-line text-stone-700">{timeline || "Timeline not generated yet."}</article>
      </section>

      <section>
        <h2 className="display mb-4 text-4xl">What We Learned From You</h2>
        <article className="soft-card whitespace-pre-line text-stone-700">{qualities || "Qualities summary not generated yet."}</article>
      </section>

      <section>
        <h2 className="display mb-4 text-4xl">Family Voices</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {(contributors || []).map((contributor) => (
            <div className="soft-card" key={contributor.id}>
              <h3 className="text-xl font-semibold">{contributor.name}</h3>
              <p className="text-stone-600">{contributor.relation || "Family"}</p>
            </div>
          ))}
        </div>
      </section>

      <AskBox vaultId={vault.id} />
    </main>
  );
}
