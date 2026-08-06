import { fail, ok } from "@/lib/api";
import { assertVaultOwnership } from "@/lib/route-helpers";
import { shareToggleSchema } from "@/lib/validators/schemas";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = shareToggleSchema.safeParse(body);
  if (!parsed.success) return fail("Invalid payload", 400);

  const guard = await assertVaultOwnership(parsed.data.vault_id);
  if (!guard.ok) return fail(guard.error, guard.status);

  const { supabase, vault } = guard;
  const { data, error } = await supabase
    .from("vaults")
    .update({ privacy_mode: parsed.data.privacy_mode })
    .eq("id", vault.id)
    .select("id,slug,privacy_mode")
    .single();

  if (error) return fail(error.message, 500);
  return ok(data);
}
