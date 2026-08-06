export type PrivacyMode = "private" | "link";

export type MemoryType =
  | "story"
  | "lesson"
  | "funny"
  | "sacrifice"
  | "milestone"
  | "quote"
  | "recipe"
  | "childhood"
  | "recent";

export type ArtifactType =
  | "letter"
  | "short_card"
  | "timeline"
  | "qualities"
  | "speech"
  | "summary";

export interface Vault {
  id: string;
  user_id: string;
  slug: string;
  mother_name: string;
  mother_nickname: string | null;
  relationship_to_mother: string | null;
  short_description: string | null;
  cover_image_url: string | null;
  privacy_mode: PrivacyMode;
  theme_style: string;
  created_at: string;
  updated_at: string;
}

export interface Contributor {
  id: string;
  vault_id: string;
  name: string;
  relation: string | null;
  email: string | null;
  created_at: string;
}

export interface Memory {
  id: string;
  vault_id: string;
  contributor_id: string | null;
  title: string;
  memory_text: string;
  memory_type: MemoryType | null;
  place_name: string | null;
  approx_year: number | null;
  mother_age_at_time: number | null;
  emotion_tags: string[];
  people_involved: string[];
  photo_url: string | null;
  upload_metadata: Record<string, unknown> | null;
  extracted_summary: string | null;
  extracted_themes: string[];
  extracted_qualities: string[];
  extracted_tone: string | null;
  extracted_key_people: string[];
  extracted_time_clues: string[];
  standout_sentence: string | null;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface GeneratedArtifact {
  id: string;
  vault_id: string;
  artifact_type: ArtifactType;
  content: string;
  version: number;
  created_at: string;
}

export interface AskSession {
  id: string;
  vault_id: string;
  question: string;
  answer: string;
  created_at: string;
}

export interface MemoryExtraction {
  summary: string;
  themes: string[];
  qualities: string[];
  emotional_tone: string;
  key_people: string[];
  place: string;
  time_clues: string[];
  standout_sentence: string;
}

export interface HydraEntity {
  type: "Mother" | "Vault" | "Memory" | "Contributor" | "Place" | "Theme" | "Quality" | "TimePeriod";
  external_id: string;
  label: string;
  metadata?: Record<string, unknown>;
}

export interface HydraRelation {
  from_type: HydraEntity["type"];
  from_external_id: string;
  relation:
    | "HAS_SUBJECT"
    | "HAS_MEMORY"
    | "SHARED"
    | "ABOUT"
    | "OCCURRED_AT"
    | "REFLECTS"
    | "HIGHLIGHTS"
    | "BELONGS_TO";
  to_type: HydraEntity["type"];
  to_external_id: string;
  metadata?: Record<string, unknown>;
}

export interface HydraGraphSummary {
  graph_mode: "full" | "limited";
  themes: string[];
  qualities: string[];
  important_places: string[];
  related_memories: string[];
}
