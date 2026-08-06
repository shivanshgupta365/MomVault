import { fail, ok } from "@/lib/api";
import { extractMemoryStructure } from "@/lib/gemini/client";
import { upsertHydraMemory } from "@/lib/hydra/client";
import { assertVaultOwnership } from "@/lib/route-helpers";
import type { Memory, MemoryExtraction, Vault } from "@/lib/types";
import { createMemorySchema } from "@/lib/validators/schemas";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = createMemorySchema.safeParse(body);

  if (!parsed.success) {
    return fail("Invalid payload", 400, { details: parsed.error.flatten() });
  }

  const guard = await assertVaultOwnership(parsed.data.vault_id);
  if (!guard.ok) return fail(guard.error, guard.status);

  const { supabase, vault } = guard;
  const memoryPayload = parsed.data;

  let contributorId: string | null = null;
  const { data: existingContributor } = await supabase
    .from("contributors")
    .select("id")
    .eq("vault_id", memoryPayload.vault_id)
    .eq("name", memoryPayload.contributor_name)
    .maybeSingle();

  if (existingContributor?.id) {
    contributorId = existingContributor.id;
  } else {
    const { data: newContributor } = await supabase
      .from("contributors")
      .insert({
        vault_id: memoryPayload.vault_id,
        name: memoryPayload.contributor_name,
      })
      .select("id")
      .single();
    contributorId = newContributor?.id || null;
  }

  const { data: memory, error: memoryError } = await supabase
    .from("memories")
    .insert({
      vault_id: memoryPayload.vault_id,
      contributor_id: contributorId,
      title: memoryPayload.title,
      memory_text: memoryPayload.memory_text,
      memory_type: memoryPayload.memory_type || null,
      place_name: memoryPayload.place_name || null,
      approx_year: memoryPayload.approx_year || null,
      mother_age_at_time: memoryPayload.mother_age_at_time || null,
      emotion_tags: memoryPayload.emotion_tags,
      people_involved: memoryPayload.people_involved,
      photo_url: memoryPayload.photo_url || null,
      upload_metadata: memoryPayload.upload_metadata || null,
    })
    .select("*")
    .single();

  if (memoryError || !memory) {
    return fail(memoryError?.message || "Could not create memory", 500);
  }

  let extraction: MemoryExtraction;
  try {
    extraction = await extractMemoryStructure(memory as Memory);
  } catch {
    extraction = {
      summary: memory.memory_text.slice(0, 220),
      themes: [],
      qualities: [],
      emotional_tone: "warm",
      key_people: memory.people_involved || [],
      place: memory.place_name || "",
      time_clues: [],
      standout_sentence: memory.memory_text.slice(0, 160),
    };
  }

  await supabase
    .from("memories")
    .update({
      extracted_summary: extraction.summary,
      extracted_themes: extraction.themes,
      extracted_qualities: extraction.qualities,
      extracted_tone: extraction.emotional_tone,
      extracted_key_people: extraction.key_people,
      extracted_time_clues: extraction.time_clues,
      standout_sentence: extraction.standout_sentence,
      place_name: memory.place_name || extraction.place || null,
    })
    .eq("id", memory.id);

  const hydraStatus = await upsertHydraMemory(
    vault as Vault,
    memory as Memory,
    extraction,
    memoryPayload.contributor_name,
  );

  return ok({ memory, extraction, ...hydraStatus }, 201);
}
