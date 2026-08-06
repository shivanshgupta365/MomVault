import { fail, ok } from "@/lib/api";
import { getAuthedUser } from "@/lib/route-helpers";
import { createVaultSchema } from "@/lib/validators/schemas";
import { slugify } from "@/lib/utils";

export async function POST(request: Request) {
  const { user, supabase } = await getAuthedUser();
  if (!user) return fail("Unauthorized", 401);

  const body = await request.json().catch(() => null);
  const parsed = createVaultSchema.safeParse(body);
  if (!parsed.success) {
    return fail("Invalid payload", 400, { details: parsed.error.flatten() });
  }

  const { mother_name, mother_nickname, relationship_to_mother, short_description, cover_image_url, privacy_mode } = parsed.data;

  const baseSlug = slugify(mother_name);
  let slug = baseSlug;

  for (let i = 0; i < 5; i += 1) {
    const suffix = i === 0 ? "" : `-${Math.floor(100 + Math.random() * 899)}`;
    slug = `${baseSlug}${suffix}`;
    const { data: existing } = await supabase.from("vaults").select("id").eq("slug", slug).maybeSingle();
    if (!existing) break;
  }

  const { data: vault, error } = await supabase
    .from("vaults")
    .insert({
      user_id: user.id,
      slug,
      mother_name,
      mother_nickname: mother_nickname || null,
      relationship_to_mother: relationship_to_mother || null,
      short_description: short_description || null,
      cover_image_url: cover_image_url || null,
      privacy_mode,
    })
    .select("*")
    .single();

  if (error) return fail(error.message, 500);

  await supabase.from("contributors").insert({
    vault_id: vault.id,
    name: user.user_metadata?.full_name || "Primary Contributor",
    relation: relationship_to_mother || "child",
    email: user.email,
  });

  return ok(vault, 201);
}
