import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const { data: profileRows, error: profileErr } = await supabase
  .from("profiles")
  .select("id")
  .limit(1);

if (profileErr) {
  console.error(profileErr.message);
  process.exit(1);
}

const userId = process.env.DEMO_USER_ID || profileRows?.[0]?.id;
if (!userId) {
  console.error("No profile found. Sign in once to create a profile, then rerun seed script.");
  process.exit(1);
}

const { data: existingVault } = await supabase
  .from("vaults")
  .select("id")
  .eq("slug", "demo-momvault")
  .maybeSingle();

let vaultId = existingVault?.id;

if (!vaultId) {
  const { data: newVault, error: vaultErr } = await supabase
    .from("vaults")
    .insert({
      user_id: userId,
      slug: "demo-momvault",
      mother_name: "Anita Sharma",
      mother_nickname: "Maa",
      relationship_to_mother: "Family",
      short_description: "A memory vault celebrating a mother whose love shaped every chapter.",
      privacy_mode: "link",
      theme_style: "soft-editorial",
    })
    .select("id")
    .single();

  if (vaultErr || !newVault) {
    console.error(vaultErr?.message || "Unable to create demo vault");
    process.exit(1);
  }

  vaultId = newVault.id;
}

const { data: contributor } = await supabase
  .from("contributors")
  .insert({
    vault_id: vaultId,
    name: "Shivansh",
    relation: "Son",
  })
  .select("id")
  .single();

const memories = [
  {
    title: "Morning Tiffin Ritual",
    memory_text: "No matter how late she slept, Maa packed my tiffin before sunrise and wrote one line of encouragement.",
    memory_type: "sacrifice",
    place_name: "Ahmedabad",
    approx_year: 2008,
    mother_age_at_time: 34,
    emotion_tags: ["gratitude", "love"],
    people_involved: ["Shivansh"],
    extracted_summary: "She woke before sunrise daily to pack tiffin and leave encouraging notes.",
    extracted_themes: ["care", "discipline"],
    extracted_qualities: ["selfless", "supportive"],
  },
  {
    title: "Exam-Day Calm",
    memory_text: "When I panicked before board exams, she held my hand and said we value effort over fear.",
    memory_type: "lesson",
    place_name: "Home",
    approx_year: 2014,
    mother_age_at_time: 40,
    emotion_tags: ["calm", "trust"],
    people_involved: ["Shivansh"],
    extracted_summary: "She reframed exam panic into effort and courage.",
    extracted_themes: ["guidance", "resilience"],
    extracted_qualities: ["wise", "patient"],
  },
  {
    title: "Sunday Laughter",
    memory_text: "Her improvised songs while cooking made every Sunday lunch feel like a celebration.",
    memory_type: "funny",
    place_name: "Kitchen",
    approx_year: 2012,
    mother_age_at_time: 38,
    emotion_tags: ["joy", "warmth"],
    people_involved: ["Dad", "Grandma"],
    extracted_summary: "She used humor and music to make ordinary meals feel festive.",
    extracted_themes: ["humor", "care"],
    extracted_qualities: ["loving", "strong"],
  },
  {
    title: "Hospital Night",
    memory_text: "She stayed awake all night by Nana's bedside, speaking softly and managing every detail.",
    memory_type: "milestone",
    place_name: "Civil Hospital",
    approx_year: 2016,
    mother_age_at_time: 42,
    emotion_tags: ["strength", "devotion"],
    people_involved: ["Nana", "Mami"],
    extracted_summary: "She carried the family through crisis with quiet leadership.",
    extracted_themes: ["protection", "resilience"],
    extracted_qualities: ["brave", "supportive"],
  },
  {
    title: "Recipe Notebook",
    memory_text: "She wrote every recipe with tiny notes like 'taste and trust your instinct'.",
    memory_type: "recipe",
    place_name: "Home",
    approx_year: 2019,
    mother_age_at_time: 45,
    emotion_tags: ["legacy", "care"],
    people_involved: ["Sister"],
    extracted_summary: "Her recipes taught both cooking and intuition.",
    extracted_themes: ["guidance", "legacy"],
    extracted_qualities: ["wise", "loving"],
  },
];

await supabase.from("memories").delete().eq("vault_id", vaultId);
await supabase.from("generated_artifacts").delete().eq("vault_id", vaultId);

for (const memory of memories) {
  await supabase.from("memories").insert({
    vault_id: vaultId,
    contributor_id: contributor?.id || null,
    ...memory,
    extracted_tone: "warm",
    extracted_key_people: memory.people_involved,
    extracted_time_clues: [String(memory.approx_year)],
    standout_sentence: memory.memory_text,
  });
}

await supabase.from("generated_artifacts").insert([
  {
    vault_id: vaultId,
    artifact_type: "letter",
    content:
      "Dear Maa,\n\nAcross years and places, your care has been our constant north star. From early morning tiffins to late-night strength in difficult moments, you taught us that love is shown in daily actions.",
    version: 1,
  },
  {
    vault_id: vaultId,
    artifact_type: "timeline",
    content:
      "2008 - Morning tiffin ritual in Ahmedabad\n2012 - Sunday laughter in the kitchen\n2014 - Exam-day calm and courage\n2016 - Hospital night leadership\n2019 - Recipe notebook legacy",
    version: 1,
  },
  {
    vault_id: vaultId,
    artifact_type: "qualities",
    content:
      "Top qualities: supportive, wise, loving, brave, patient\nWhat she taught us: care in action, courage under pressure, joy in routine, trust your instincts, family-first leadership.",
    version: 1,
  },
]);

console.log(`Seed complete. Demo slug: demo-momvault (vault id: ${vaultId})`);
