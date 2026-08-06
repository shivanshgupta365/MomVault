import type { GeneratedArtifact, Memory, Vault } from "@/lib/types";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function getVaultById(vaultId: string): Promise<Vault | null> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.from("vaults").select("*").eq("id", vaultId).maybeSingle();
  if (error || !data) return null;
  return data as Vault;
}

export async function getVaultBySlug(slug: string): Promise<Vault | null> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.from("vaults").select("*").eq("slug", slug).maybeSingle();
  if (error || !data) return null;
  return data as Vault;
}

export async function getMemoriesByVault(vaultId: string): Promise<Memory[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("memories")
    .select("*")
    .eq("vault_id", vaultId)
    .order("approx_year", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: true });

  return (data || []) as Memory[];
}

export async function getArtifactsByVault(vaultId: string): Promise<GeneratedArtifact[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("generated_artifacts")
    .select("*")
    .eq("vault_id", vaultId)
    .order("created_at", { ascending: false });

  return (data || []) as GeneratedArtifact[];
}

export async function getLatestArtifact(vaultId: string, artifactType: string): Promise<GeneratedArtifact | null> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("generated_artifacts")
    .select("*")
    .eq("vault_id", vaultId)
    .eq("artifact_type", artifactType)
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();

  return (data as GeneratedArtifact) || null;
}
