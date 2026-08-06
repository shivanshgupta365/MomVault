import { fail, ok } from "@/lib/api";
import { askMomVault } from "@/lib/gemini/client";
import { getHydraSummary } from "@/lib/hydra/client";
import { assertVaultAccess } from "@/lib/route-helpers";
import { askSchema } from "@/lib/validators/schemas";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = askSchema.safeParse(body);
  if (!parsed.success) return fail("Invalid payload", 400);

  const guard = await assertVaultAccess(parsed.data.vault_id);
  if (!guard.ok) return fail(guard.error, guard.status);

  const { supabase, vault } = guard;

  const { data: memories } = await supabase
    .from("memories")
    .select("title,memory_text,place_name,approx_year,people_involved,extracted_themes,extracted_qualities")
    .eq("vault_id", vault.id)
    .order("created_at", { ascending: true });

  const graph = await getHydraSummary(vault.id, parsed.data.question);
  const answer = await askMomVault(parsed.data.question, memories || [], graph);

  if (guard.user?.id === vault.user_id) {
    await supabase.from("ask_sessions").insert({
      vault_id: vault.id,
      question: parsed.data.question,
      answer,
    });
  }

  return ok({ answer, graph_mode: graph.graph_mode });
}
