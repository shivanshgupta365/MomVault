import Link from "next/link";
import { notFound } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function VaultDashboardPage({ params }: Props) {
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

  const [{ count: memoryCount }, { count: artifactCount }] = await Promise.all([
    supabase.from("memories").select("id", { count: "exact", head: true }).eq("vault_id", vault.id),
    supabase
      .from("generated_artifacts")
      .select("id", { count: "exact", head: true })
      .eq("vault_id", vault.id),
  ]);

  return (
    <section className="space-y-6">
      <div className="soft-card">
        <p className="eyebrow">Vault Overview</p>
        <h1 className="display mt-3 text-5xl">{vault.mother_name}</h1>
        <p className="mt-3 max-w-3xl text-stone-600">{vault.short_description || "No description yet."}</p>
        <div className="mt-5 flex flex-wrap gap-3 text-sm text-stone-700">
          <span className="tag">Memories: {memoryCount || 0}</span>
          <span className="tag">Artifacts: {artifactCount || 0}</span>
          <span className="tag">Privacy: {vault.privacy_mode}</span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Link className="soft-card hover:shadow-md" href={`/dashboard/vault/${vault.id}/memories`}>
          <h2 className="display text-3xl">Memories</h2>
          <p className="mt-2 text-stone-600">Add stories, quotes, lessons, and moments.</p>
        </Link>
        <Link className="soft-card hover:shadow-md" href={`/dashboard/vault/${vault.id}/generate`}>
          <h2 className="display text-3xl">Generate</h2>
          <p className="mt-2 text-stone-600">Create tribute letter, timeline, qualities, and speech.</p>
        </Link>
        <Link className="soft-card hover:shadow-md" href={`/dashboard/vault/${vault.id}/settings`}>
          <h2 className="display text-3xl">Settings</h2>
          <p className="mt-2 text-stone-600">Manage privacy and shareable links.</p>
        </Link>
        <Link className="soft-card hover:shadow-md" href={`/vault/${vault.slug}`}>
          <h2 className="display text-3xl">Public Tribute</h2>
          <p className="mt-2 text-stone-600">Open the final shareable page.</p>
        </Link>
      </div>
    </section>
  );
}
