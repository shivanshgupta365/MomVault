import { z } from "zod";
import { MEMORY_TYPES } from "@/lib/constants";

export const createVaultSchema = z.object({
  mother_name: z.string().min(2),
  mother_nickname: z.string().optional().nullable(),
  relationship_to_mother: z.string().optional().nullable(),
  short_description: z.string().max(300).optional().nullable(),
  cover_image_url: z.string().url().optional().nullable().or(z.literal("")),
  privacy_mode: z.enum(["private", "link"]),
});

export const createMemorySchema = z.object({
  vault_id: z.string().uuid(),
  title: z.string().min(2),
  memory_text: z.string().min(10),
  memory_type: z.enum(MEMORY_TYPES).optional().nullable(),
  place_name: z.string().optional().nullable(),
  approx_year: z.number().int().min(1900).max(new Date().getFullYear()).optional().nullable(),
  mother_age_at_time: z.number().int().min(0).max(120).optional().nullable(),
  emotion_tags: z.array(z.string()).default([]),
  people_involved: z.array(z.string()).default([]),
  contributor_name: z.string().min(2),
  photo_url: z.string().url().optional().nullable().or(z.literal("")),
  upload_metadata: z.record(z.string(), z.unknown()).optional().nullable(),
});

export const listMemoriesQuerySchema = z.object({
  vaultId: z.string().uuid(),
});

export const generateSchema = z.object({
  vault_id: z.string().uuid(),
});

export const askSchema = z.object({
  vault_id: z.string().uuid(),
  question: z.string().min(6),
});

export const shareToggleSchema = z.object({
  vault_id: z.string().uuid(),
  privacy_mode: z.enum(["private", "link"]),
});
