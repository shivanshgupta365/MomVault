import { fail, ok } from "@/lib/api";
import { assertVaultOwnership } from "@/lib/route-helpers";
import { listMemoriesQuerySchema } from "@/lib/validators/schemas";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const parsed = listMemoriesQuerySchema.safeParse({ vaultId: url.searchParams.get("vaultId") });

  if (!parsed.success) {
    return fail("Invalid query", 400);
  }

  const guard = await assertVaultOwnership(parsed.data.vaultId);
  if (!guard.ok) return fail(guard.error, guard.status);

  const { supabase } = guard;
  const { data, error } = await supabase
    .from("memories")
    .select("*")
    .eq("vault_id", parsed.data.vaultId)
    .order("created_at", { ascending: false });

  if (error) return fail(error.message, 500);
  return ok(data || []);
}
