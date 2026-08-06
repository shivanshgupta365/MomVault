import { describe, expect, it } from "vitest";
import { createMemorySchema, createVaultSchema } from "@/lib/validators/schemas";

describe("createVaultSchema", () => {
  it("accepts valid payload", () => {
    const result = createVaultSchema.safeParse({
      mother_name: "Anita",
      mother_nickname: "Maa",
      relationship_to_mother: "Son",
      short_description: "A tribute",
      cover_image_url: "https://example.com/cover.jpg",
      privacy_mode: "private",
    });

    expect(result.success).toBe(true);
  });

  it("rejects invalid privacy mode", () => {
    const result = createVaultSchema.safeParse({
      mother_name: "Anita",
      privacy_mode: "public",
    });

    expect(result.success).toBe(false);
  });
});

describe("createMemorySchema", () => {
  it("accepts valid memory payload", () => {
    const result = createMemorySchema.safeParse({
      vault_id: "123e4567-e89b-12d3-a456-426614174000",
      title: "Exam Day",
      memory_text: "She calmed me before exams and gave me confidence.",
      memory_type: "lesson",
      contributor_name: "Shivansh",
      emotion_tags: ["gratitude"],
      people_involved: ["mom"],
    });

    expect(result.success).toBe(true);
  });

  it("rejects too-short memory text", () => {
    const result = createMemorySchema.safeParse({
      vault_id: "123e4567-e89b-12d3-a456-426614174000",
      title: "Short",
      memory_text: "tiny",
      contributor_name: "Shivansh",
      emotion_tags: [],
      people_involved: [],
    });

    expect(result.success).toBe(false);
  });
});
