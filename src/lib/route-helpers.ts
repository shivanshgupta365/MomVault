import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function getAuthedUser() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return { user, supabase };
}

export async function assertVaultOwnership(vaultId: string) {
  const { user, supabase } = await getAuthedUser();

  if (!user) {
    return { ok: false as const, status: 401, error: "Unauthorized", supabase };
  }

  const { data, error } = await supabase
    .from("vaults")
    .select("*")
    .eq("id", vaultId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error || !data) {
    return { ok: false as const, status: 403, error: "Vault not found or access denied", supabase };
  }

  return { ok: true as const, vault: data, user, supabase };
}

export async function assertVaultAccess(vaultId: string) {
  const { user, supabase } = await getAuthedUser();

  const query = supabase.from("vaults").select("*").eq("id", vaultId);
  const { data, error } = user
    ? await query.or(`user_id.eq.${user.id},privacy_mode.eq.link`).maybeSingle()
    : await query.eq("privacy_mode", "link").maybeSingle();

  if (error || !data) {
    return { ok: false as const, status: 404, error: "Vault not found or inaccessible", supabase, user };
  }

  return { ok: true as const, vault: data, user, supabase };
}
