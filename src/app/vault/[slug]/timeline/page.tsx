import { notFound } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function VaultTimelinePage({ params }: Props) {
  const { slug } = await params;
  const supabase = await createServerSupabaseClient();

  const { data: vault } = await supabase.from("vaults").select("*").eq("slug", slug).maybeSingle();
  if (!vault) return notFound();

  const { data: artifact } = await supabase
    .from("generated_artifacts")
    .select("content")
    .eq("vault_id", vault.id)
    .eq("artifact_type", "timeline")
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();

  return (
    <main className="page-shell">
      <h1 className="display text-5xl">{vault.mother_name}&apos;s Timeline</h1>
      <article className="soft-card mt-5 whitespace-pre-line text-stone-700">
        {artifact?.content || "No generated timeline yet."}
      </article>
    </main>
  );
}
