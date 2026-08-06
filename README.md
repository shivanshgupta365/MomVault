# MomVault

MomVault is a memory-native tribute app where families collect stories, lessons, quotes, and photos about their mother, then generate:

- a tribute letter
- a short card message
- a timeline
- recurring qualities and values
- a family speech
- Ask MomVault reflection answers

Stack: Next.js (App Router, TypeScript) + Supabase + HydraDB + Gemini.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy env template and fill values:
   ```bash
   cp .env.example .env.local
   ```
3. Apply Supabase SQL schema from `supabase/schema.sql`.
4. Run dev server:
   ```bash
   npm run dev
   ```
5. Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

Required variables are in `.env.example`:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `HYDRADB_API_KEY`
- `HYDRADB_BASE_URL`
- `HYDRADB_TENANT_ID`
- `GEMINI_API_KEY`
- `GEMINI_MODEL` (default `gemini-2.5-pro`)
- `APP_BASE_URL`

## Routes

Public:

- `/`
- `/create`
- `/vault/[slug]`
- `/vault/[slug]/letter`
- `/vault/[slug]/timeline`

Authenticated dashboard:

- `/auth/sign-in`
- `/dashboard`
- `/dashboard/vault/[id]`
- `/dashboard/vault/[id]/memories`
- `/dashboard/vault/[id]/generate`
- `/dashboard/vault/[id]/settings`

## API Routes

- `POST /api/vault/create`
- `POST /api/memory/create`
- `GET /api/memory/list?vaultId=...`
- `POST /api/generate/letter`
- `POST /api/generate/timeline`
- `POST /api/generate/qualities`
- `POST /api/ask`
- `POST /api/share/toggle`

Each route returns JSON with shape:

```json
{ "ok": true, "data": {} }
```

or

```json
{ "ok": false, "error": "..." }
```

## HydraDB Behavior

Hydra integration is best-effort:

- If Hydra credentials are configured and graph endpoints are available, entities and relations are upserted.
- If graph endpoints fail, fallback tries memory ingest endpoint.
- If Hydra is unavailable, app stays functional with `graph_mode: "limited"`.

## Demo Seed

Seed script:

```bash
node scripts/seed-demo.mjs
```

This script creates/refreshes a demo vault with slug `demo-momvault` and sample memories/artifacts.

If no profile exists yet, sign in once first so a `profiles` row is available.

## Tests

Run tests:

```bash
npm test
```

Current test coverage includes:

- validators
- Gemini JSON parsing hardening
- Hydra mapping idempotent dedupe behavior

## High-Level File Structure

- `src/app/*`: pages and API route handlers
- `src/components/*`: landing, dashboard, and tribute UI
- `src/lib/supabase/*`: browser/server/admin clients + auth guard
- `src/lib/gemini/*`: prompt templates and generation helpers
- `src/lib/hydra/*`: graph modeling and fallback integration
- `src/lib/validators/*`: zod payload schemas
- `supabase/schema.sql`: database and RLS policies
- `scripts/seed-demo.mjs`: deterministic demo data
