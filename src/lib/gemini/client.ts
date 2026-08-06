import { GoogleGenAI } from "@google/genai";
import type { Memory, MemoryExtraction, Vault } from "@/lib/types";
import { extractJsonObject, safeParseJson, uniqueStrings } from "@/lib/utils";
import {
  askPrompt,
  letterPrompt,
  memoryExtractionPrompt,
  qualitiesPrompt,
  shortCardPrompt,
  speechPrompt,
  timelinePrompt,
} from "@/lib/gemini/prompts";

function getModel() {
  return process.env.GEMINI_MODEL || "gemini-2.5-pro";
}

function getClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Missing GEMINI_API_KEY");
  }
  return new GoogleGenAI({ apiKey });
}

async function generateText(prompt: string) {
  const ai = getClient();
  const response = await ai.models.generateContent({
    model: getModel(),
    contents: prompt,
  });

  return response.text || "";
}

export async function extractMemoryStructure(memory: Pick<Memory, "title" | "memory_text" | "memory_type" | "place_name" | "approx_year" | "mother_age_at_time" | "emotion_tags" | "people_involved">): Promise<MemoryExtraction> {
  try {
    const raw = await generateText(memoryExtractionPrompt(memory));
    const parsed = safeParseJson<MemoryExtraction>(extractJsonObject(raw), {
      summary: memory.memory_text.slice(0, 220),
      themes: [],
      qualities: [],
      emotional_tone: "warm",
      key_people: memory.people_involved,
      place: memory.place_name || "",
      time_clues: [],
      standout_sentence: memory.memory_text.split(".")[0] || memory.memory_text,
    });

    return {
      summary: parsed.summary || memory.memory_text.slice(0, 220),
      themes: uniqueStrings(parsed.themes || []),
      qualities: uniqueStrings(parsed.qualities || []),
      emotional_tone: parsed.emotional_tone || "warm",
      key_people: uniqueStrings(parsed.key_people || memory.people_involved || []),
      place: parsed.place || memory.place_name || "",
      time_clues: uniqueStrings(parsed.time_clues || []),
      standout_sentence: parsed.standout_sentence || memory.memory_text.slice(0, 160),
    };
  } catch {
    return {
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
}

export async function generateLetter(
  vault: Vault,
  memories: Memory[],
  extractions: MemoryExtraction[],
  graphContext: unknown,
) {
  return generateText(letterPrompt(vault, memories, extractions, graphContext));
}

export async function generateTimeline(memories: Memory[], extractions: MemoryExtraction[]) {
  return generateText(timelinePrompt(memories, extractions));
}

export async function generateQualities(
  memories: Memory[],
  extractions: MemoryExtraction[],
  graphContext: unknown,
) {
  return generateText(qualitiesPrompt(memories, extractions, graphContext));
}

export async function generateShortCard(vault: Vault, extractions: MemoryExtraction[]) {
  return generateText(shortCardPrompt(vault, extractions));
}

export async function generateSpeech(vault: Vault, memories: Memory[], extractions: MemoryExtraction[]) {
  return generateText(speechPrompt(vault, memories, extractions));
}

export async function askMomVault(question: string, memories: unknown[], graphContext: unknown) {
  return generateText(askPrompt(question, memories, graphContext));
}
