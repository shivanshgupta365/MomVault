import { notFound } from "next/navigation";
import { MemoryForm } from "@/components/dashboard/memory-form";
import { MemoryGrid } from "@/components/vault/memory-grid";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Memory } from "@/lib/types";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function VaultMemoriesPage({ params }: Props) {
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

  const { data: memories } = await supabase
    .from("memories")
    .select("*")
    .eq("vault_id", vault.id)
    .order("created_at", { ascending: false });

  return (
    <section className="space-y-8">
      <div>
        <p className="eyebrow">Memories</p>
        <h1 className="display mt-2 text-4xl">{vault.mother_name}&apos;s Story Archive</h1>
      </div>

      <MemoryForm vaultId={vault.id} />

      <section>
        <h2 className="display mb-4 text-3xl">Saved Memories</h2>
        <MemoryGrid memories={(memories || []) as Memory[]} />
      </section>
    </section>
  );
}
