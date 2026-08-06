import { describe, expect, it } from "vitest";
import { buildHydraPayload } from "@/lib/hydra/client";
import type { Memory, Vault } from "@/lib/types";

const vault: Vault = {
  id: "vault-1",
  user_id: "user-1",
  slug: "demo",
  mother_name: "Anita",
  mother_nickname: "Maa",
  relationship_to_mother: "Son",
  short_description: "desc",
  cover_image_url: null,
  privacy_mode: "private",
  theme_style: "soft-editorial",
  created_at: "",
  updated_at: "",
};

const memory: Memory = {
  id: "memory-1",
  vault_id: "vault-1",
  contributor_id: null,
  title: "Test",
  memory_text: "Memory",
  memory_type: "story",
  place_name: "Ahmedabad",
  approx_year: 2011,
  mother_age_at_time: 33,
  emotion_tags: [],
  people_involved: [],
  photo_url: null,
  upload_metadata: null,
  extracted_summary: null,
  extracted_themes: [],
  extracted_qualities: [],
  extracted_tone: null,
  extracted_key_people: [],
  extracted_time_clues: [],
  standout_sentence: null,
  is_featured: false,
  created_at: "",
  updated_at: "",
};

describe("buildHydraPayload", () => {
  it("dedupes entities and relations", () => {
    const payload = buildHydraPayload(
      vault,
      memory,
      {
        summary: "summary",
        themes: ["care", "care"],
        qualities: ["strong", "strong"],
        emotional_tone: "warm",
        key_people: ["A"],
        place: "Ahmedabad",
        time_clues: ["2011", "2011"],
        standout_sentence: "line",
      },
      "Shivansh",
    );

    const themeEntities = payload.entities.filter((e) => e.type === "Theme");
    const qualityEntities = payload.entities.filter((e) => e.type === "Quality");

    expect(themeEntities.length).toBe(1);
    expect(qualityEntities.length).toBe(1);

    const relationKeys = new Set(
      payload.relations.map(
        (r) => `${r.from_type}-${r.from_external_id}-${r.relation}-${r.to_type}-${r.to_external_id}`,
      ),
    );
    expect(relationKeys.size).toBe(payload.relations.length);
  });
});
