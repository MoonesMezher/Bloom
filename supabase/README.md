# Bloom — Supabase Schema

PostgreSQL schema for the Bloom couples app. The React client in `src/` reads and writes via Supabase Auth + PostgREST.

## Quick setup (recommended)

1. Create a [Supabase](https://supabase.com) project.
2. Open **SQL Editor** in the dashboard.
3. Copy the **entire** contents of [`BLOOM_FULL_SETUP.sql`](./BLOOM_FULL_SETUP.sql).
4. Paste into SQL Editor and click **Run**.
5. Add env vars to your app (see below) and restart the dev server.

> **One file only** — `BLOOM_FULL_SETUP.sql` merges migrations `001`–`004` into a single idempotent script. The system admin is seeded automatically at the bottom. Optional demo seed remains commented.

### Fresh vs partial install

| Scenario | What to do |
|----------|------------|
| **New Supabase project** | Run the full `BLOOM_FULL_SETUP.sql` once. |
| **Previous run failed mid-script** | Reset the database (new project or Dashboard → Database → reset) and run the full file again. Partial runs leave broken objects. |
| **Already applied 001 only** | Run `002_full_bloom_schema.sql` then `004_seed_system_admin.sql`, or reset and use the merged file. |

Recent hardening in `002` / the merged file: grants run **after** RPC definitions, `auth.users` trigger uses `auth.users` (not `public.auth.users`), storage paths use safe UUID parsing, avatar reads are partner-scoped, profile updates use `WITH CHECK`, notifications populate `link_path` / `actor_id`, and `admin_create_bloom_space` creates partner accounts in SQL (avoids Auth signup email rate limits).

### Admin create space failed with 429 / `over_email_send_rate_limit`

Older app versions called `auth.signUp()` twice after creating a space, which sent confirmation emails and hit Supabase’s email cap. **Update the app and re-run the `admin_create_bloom_space` function** from `002` or the merged setup file. Partner accounts are now created inside the RPC (same technique as the admin seed). Delete any empty spaces left from failed attempts in the admin dashboard.

## System admin (seeded)

`BLOOM_FULL_SETUP.sql` creates a system admin via SQL (idempotent):

| Field | Value |
|-------|--------|
| Email | `moonesmezher9@gmail.com` |
| Password | `moonesmezher9@gmail.com` (initial seed only) |

Sign in at **`/admin`** (direct URL only — not linked from the public app UI). **Change this password after first login in production** (Supabase Dashboard → Authentication → Users).

## Environment variables

Copy `.env.example` to `.env` in the project root:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
```

(`VITE_SUPABASE_PUBLISHABLE_KEY` is also supported if your project uses that name.)

Find URL and anon key in Supabase Dashboard → **Project Settings** → **API**.

Without these vars, the app uses a **localStorage demo fallback in development only**. Production builds require Supabase — see [`DEPLOY.md`](../DEPLOY.md).

## Optional demo seed

After running `BLOOM_FULL_SETUP.sql`, you can optionally uncomment the demo block at the very bottom to seed a Moones & Nagham demo space (requires creating partner auth users first).

## Legacy migrations

Individual files remain for reference / CLI workflows:

| File | Purpose |
|------|---------|
| `migrations/001_bloom_together_schema.sql` | Foundation schema |
| `migrations/002_full_bloom_schema.sql` | App-complete layer |
| `migrations/003_seed_demo_optional.sql` | Commented demo seed |
| `migrations/004_seed_system_admin.sql` | System admin auth + `public.admins` seed |

Regenerate the consolidated file after editing migrations:

```bash
node scripts/build-bloom-sql.mjs
```

### Supabase CLI (when linked)

```bash
supabase db push
```

## Table overview

| Table | Purpose |
|-------|---------|
| `admins` | SaaS operators who manage Bloom Spaces |
| `bloom_spaces` | A couple's shared space (max 2 partners) |
| `bloom_space_members` / `space_members` (view) | Partner membership + `partner_slot` |
| `profiles` | Per-user display name, nickname, avatar, active space |
| `space_settings` | Notifications, sounds, theme, anniversary, demo flag |
| `flower_balances` | Integer flower score + 0–3 task streak per partner |
| `tasks` | Kanban tasks (`todo` / `doing` / `done`) |
| `moments` | Timeline photos and quote cards |
| `gallery_images` | Photo gallery grid |
| `likes`, `comments` | Social on moments / gallery |
| `messages` | In-app couple chat |
| `notifications` | Partner activity feed |
| `stories` | Our Story — one entry per partner per space |
| `notes` | Sticky notes and quote cards |

## Key RPCs (callable from client)

| Function | Role |
|----------|------|
| `join_bloom_space(invite_code)` | Second partner joins (max 2) |
| `gift_flowers(space_id, amount, message?)` | Gift flowers — returns updated `flower_balances` JSON |
| `get_flower_scores(space_id)` | Read both partners' balance + task streak |
| `heartbeat_presence(space_id)` | Updates `profiles.last_seen_at` for online status |
| `admin_list_spaces()` | Admin dashboard — all spaces with partner names & emails |
| `admin_get_statistics()` | Platform-wide counts + per-space breakdown |
| `admin_create_bloom_space(...)` | Admin provisions space + both partner auth accounts (no signup emails) |
| `admin_delete_bloom_space(space_id)` | Admin deletes (blocks demo spaces) |

## Flower reward logic

1. Task moves to `status = 'done'` (assignee only) → `flower_balances.task_streak` increments  
2. At streak **4** → **+10** `balance`, streak resets  
3. Gifting uses `gift_flowers()` RPC — all balance math happens in SQL; the app reads returned balances

## Encryption (client-side)

Set `VITE_BLOOM_ENCRYPTION_KEY` in `.env` (same value for both partners). Chat messages, notes, and moment text are encrypted before insert and decrypted in the browser. Existing plain-text rows still display normally.
