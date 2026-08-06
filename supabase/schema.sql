create extension if not exists pgcrypto;

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  full_name text,
  created_at timestamptz not null default now()
);

create table if not exists vaults (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  slug text unique not null,
  mother_name text not null,
  mother_nickname text,
  relationship_to_mother text,
  short_description text,
  cover_image_url text,
  privacy_mode text not null default 'private' check (privacy_mode in ('private', 'link')),
  theme_style text not null default 'soft-editorial',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists contributors (
  id uuid primary key default gen_random_uuid(),
  vault_id uuid not null references vaults(id) on delete cascade,
  name text not null,
  relation text,
  email text,
  created_at timestamptz not null default now()
);

create table if not exists memories (
  id uuid primary key default gen_random_uuid(),
  vault_id uuid not null references vaults(id) on delete cascade,
  contributor_id uuid references contributors(id) on delete set null,
  title text not null,
  memory_text text not null,
  memory_type text,
  place_name text,
  approx_year int,
  mother_age_at_time int,
  emotion_tags text[] not null default '{}',
  people_involved text[] not null default '{}',
  photo_url text,
  upload_metadata jsonb,
  extracted_summary text,
  extracted_themes text[] not null default '{}',
  extracted_qualities text[] not null default '{}',
  extracted_tone text,
  extracted_key_people text[] not null default '{}',
  extracted_time_clues text[] not null default '{}',
  standout_sentence text,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists generated_artifacts (
  id uuid primary key default gen_random_uuid(),
  vault_id uuid not null references vaults(id) on delete cascade,
  artifact_type text not null check (artifact_type in ('letter', 'short_card', 'timeline', 'qualities', 'speech', 'summary')),
  content text not null,
  version int not null default 1,
  created_at timestamptz not null default now()
);

create table if not exists ask_sessions (
  id uuid primary key default gen_random_uuid(),
  vault_id uuid not null references vaults(id) on delete cascade,
  question text not null,
  answer text not null,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_vaults_updated_at on vaults;
create trigger set_vaults_updated_at before update on vaults
for each row execute function set_updated_at();

drop trigger if exists set_memories_updated_at on memories;
create trigger set_memories_updated_at before update on memories
for each row execute function set_updated_at();

alter table profiles enable row level security;
alter table vaults enable row level security;
alter table contributors enable row level security;
alter table memories enable row level security;
alter table generated_artifacts enable row level security;
alter table ask_sessions enable row level security;

create policy "profiles read own" on profiles
for select using (auth.uid() = id);

create policy "profiles insert own" on profiles
for insert with check (auth.uid() = id);

create policy "profiles update own" on profiles
for update using (auth.uid() = id);

create policy "vaults read own or link" on vaults
for select using (auth.uid() = user_id or privacy_mode = 'link');

create policy "vaults write own" on vaults
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "contributors read for accessible vault" on contributors
for select using (
  exists (
    select 1 from vaults v
    where v.id = contributors.vault_id
    and (v.user_id = auth.uid() or v.privacy_mode = 'link')
  )
);

create policy "contributors write own vault" on contributors
for all using (
  exists (select 1 from vaults v where v.id = contributors.vault_id and v.user_id = auth.uid())
) with check (
  exists (select 1 from vaults v where v.id = contributors.vault_id and v.user_id = auth.uid())
);

create policy "memories read for accessible vault" on memories
for select using (
  exists (
    select 1 from vaults v
    where v.id = memories.vault_id
    and (v.user_id = auth.uid() or v.privacy_mode = 'link')
  )
);

create policy "memories write own vault" on memories
for all using (
  exists (select 1 from vaults v where v.id = memories.vault_id and v.user_id = auth.uid())
) with check (
  exists (select 1 from vaults v where v.id = memories.vault_id and v.user_id = auth.uid())
);

create policy "artifacts read for accessible vault" on generated_artifacts
for select using (
  exists (
    select 1 from vaults v
    where v.id = generated_artifacts.vault_id
    and (v.user_id = auth.uid() or v.privacy_mode = 'link')
  )
);

create policy "artifacts write own vault" on generated_artifacts
for all using (
  exists (select 1 from vaults v where v.id = generated_artifacts.vault_id and v.user_id = auth.uid())
) with check (
  exists (select 1 from vaults v where v.id = generated_artifacts.vault_id and v.user_id = auth.uid())
);

create policy "ask read for accessible vault" on ask_sessions
for select using (
  exists (
    select 1 from vaults v
    where v.id = ask_sessions.vault_id
    and (v.user_id = auth.uid() or v.privacy_mode = 'link')
  )
);

create policy "ask write own vault" on ask_sessions
for all using (
  exists (select 1 from vaults v where v.id = ask_sessions.vault_id and v.user_id = auth.uid())
) with check (
  exists (select 1 from vaults v where v.id = ask_sessions.vault_id and v.user_id = auth.uid())
);
