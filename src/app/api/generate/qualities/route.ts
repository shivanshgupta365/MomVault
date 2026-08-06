import { fail, ok } from "@/lib/api";
import { generateQualities } from "@/lib/gemini/client";
import { getHydraSummary } from "@/lib/hydra/client";
import { assertVaultOwnership } from "@/lib/route-helpers";
import type { MemoryExtraction } from "@/lib/types";
import { generateSchema } from "@/lib/validators/schemas";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = generateSchema.safeParse(body);
  if (!parsed.success) return fail("Invalid payload", 400);

  const guard = await assertVaultOwnership(parsed.data.vault_id);
  if (!guard.ok) return fail(guard.error, guard.status);

  const { supabase, vault } = guard;
  const { data: memories } = await supabase.from("memories").select("*").eq("vault_id", vault.id);
  const memoryList = memories || [];

  const extractions: MemoryExtraction[] = memoryList.map((memory) => ({
    summary: memory.extracted_summary || memory.memory_text.slice(0, 220),
    themes: memory.extracted_themes || [],
    qualities: memory.extracted_qualities || [],
    emotional_tone: memory.extracted_tone || "warm",
    key_people: memory.extracted_key_people || memory.people_involved || [],
    place: memory.place_name || "",
    time_clues: memory.extracted_time_clues || [],
    standout_sentence: memory.standout_sentence || memory.memory_text.slice(0, 160),
  }));

  const graph = await getHydraSummary(vault.id);
  const qualities = await generateQualities(memoryList, extractions, graph);

  const { data: latest } = await supabase
    .from("generated_artifacts")
    .select("version")
    .eq("vault_id", vault.id)
    .eq("artifact_type", "qualities")
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();

  await supabase.from("generated_artifacts").insert({
    vault_id: vault.id,
    artifact_type: "qualities",
    content: qualities,
    version: (latest?.version || 0) + 1,
  });

  return ok({ graph_mode: graph.graph_mode, qualities });
}
