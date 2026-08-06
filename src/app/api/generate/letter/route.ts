import { fail, ok } from "@/lib/api";
import {
  generateLetter,
  generateShortCard,
  generateSpeech,
} from "@/lib/gemini/client";
import { getHydraSummary } from "@/lib/hydra/client";
import { assertVaultOwnership } from "@/lib/route-helpers";
import type { MemoryExtraction } from "@/lib/types";
import { generateSchema } from "@/lib/validators/schemas";

async function nextVersion(supabase: Awaited<ReturnType<typeof assertVaultOwnership>> extends { supabase: infer T } ? T : never, vaultId: string, artifactType: string) {
  const { data } = await supabase
    .from("generated_artifacts")
    .select("version")
    .eq("vault_id", vaultId)
    .eq("artifact_type", artifactType)
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();

  return (data?.version || 0) + 1;
}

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

  const [letter, shortCard, speech] = await Promise.all([
    generateLetter(vault, memoryList, extractions, graph),
    generateShortCard(vault, extractions),
    generateSpeech(vault, memoryList, extractions),
  ]);

  const letterVersion = await nextVersion(supabase, vault.id, "letter");
  const shortCardVersion = await nextVersion(supabase, vault.id, "short_card");
  const speechVersion = await nextVersion(supabase, vault.id, "speech");

  await supabase.from("generated_artifacts").insert([
    { vault_id: vault.id, artifact_type: "letter", content: letter, version: letterVersion },
    { vault_id: vault.id, artifact_type: "short_card", content: shortCard, version: shortCardVersion },
    { vault_id: vault.id, artifact_type: "speech", content: speech, version: speechVersion },
  ]);

  return ok({
    graph_mode: graph.graph_mode,
    artifacts: {
      letter,
      short_card: shortCard,
      speech,
    },
  });
}
