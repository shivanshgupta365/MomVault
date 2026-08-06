import type { Memory, MemoryExtraction, Vault } from "@/lib/types";

export function memoryExtractionPrompt(memory: Pick<Memory, "title" | "memory_text" | "memory_type" | "place_name" | "approx_year" | "mother_age_at_time" | "emotion_tags" | "people_involved">) {
  return `You are extracting structured memory intelligence for MomVault.
Return valid JSON only (no markdown).

Schema:
{
  "summary": "string",
  "themes": ["string"],
  "qualities": ["string"],
  "emotional_tone": "string",
  "key_people": ["string"],
  "place": "string",
  "time_clues": ["string"],
  "standout_sentence": "string"
}

Memory input:
${JSON.stringify(memory, null, 2)}`;
}

export function letterPrompt(
  vault: Vault,
  memories: Memory[],
  extractions: MemoryExtraction[],
  graphContext: unknown,
) {
  return `Write a heartfelt letter (500-800 words) to ${vault.mother_name}.
Style: warm, specific, grounded in real family memories.
Do not invent memories not present in context.

Vault context:
${JSON.stringify(
    {
      mother_name: vault.mother_name,
      nickname: vault.mother_nickname,
      relationship_to_mother: vault.relationship_to_mother,
      short_description: vault.short_description,
    },
    null,
    2,
  )}

Memories:
${JSON.stringify(memories.map((m) => ({ title: m.title, text: m.memory_text, place: m.place_name, approx_year: m.approx_year })), null, 2)}

Extractions:
${JSON.stringify(extractions, null, 2)}

Graph context:
${JSON.stringify(graphContext, null, 2)}`;
}

export function timelinePrompt(memories: Memory[], extractions: MemoryExtraction[]) {
  return `Create a chronological memory timeline from the provided memories.
Return plain text with 6-12 bullets, each starting with a year or time clue.
Ground only in supplied data.

Memories:
${JSON.stringify(memories, null, 2)}

Extractions:
${JSON.stringify(extractions, null, 2)}`;
}

export function qualitiesPrompt(
  memories: Memory[],
  extractions: MemoryExtraction[],
  graphContext: unknown,
) {
  return `Summarize top recurring qualities and lessons from these memories.
Return sections:
1) Top Qualities (5)
2) What She Taught Us (5 bullets)
3) Why these themes repeat (short paragraph)

Memories:
${JSON.stringify(memories, null, 2)}

Extractions:
${JSON.stringify(extractions, null, 2)}

Graph context:
${JSON.stringify(graphContext, null, 2)}`;
}

export function shortCardPrompt(vault: Vault, extractions: MemoryExtraction[]) {
  return `Write a concise loving card (90-130 words) for ${vault.mother_name} grounded in these extracted memories:
${JSON.stringify(extractions, null, 2)}`;
}

export function speechPrompt(vault: Vault, memories: Memory[], extractions: MemoryExtraction[]) {
  return `Write a family speech (350-500 words) for ${vault.mother_name}.
It should sound speakable, emotionally grounded, and based only on supplied memories.

Memories:
${JSON.stringify(memories, null, 2)}

Extractions:
${JSON.stringify(extractions, null, 2)}`;
}

export function askPrompt(question: string, memories: unknown[], graphContext: unknown) {
  return `You are Ask MomVault. Answer only using supplied vault memories and graph context.
If evidence is weak, say that directly.

Question: ${question}

Memories:
${JSON.stringify(memories, null, 2)}

Graph context:
${JSON.stringify(graphContext, null, 2)}`;
}
