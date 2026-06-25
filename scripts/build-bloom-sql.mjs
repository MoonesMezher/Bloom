import { readFileSync, writeFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const m001 = readFileSync(join(root, 'supabase/migrations/001_bloom_together_schema.sql'), 'utf8')
const m002 = readFileSync(join(root, 'supabase/migrations/002_full_bloom_schema.sql'), 'utf8')
const m003 = readFileSync(join(root, 'supabase/migrations/003_seed_demo_optional.sql'), 'utf8')
const m004 = readFileSync(join(root, 'supabase/migrations/004_seed_system_admin.sql'), 'utf8')
const m006 = readFileSync(join(root, 'supabase/migrations/006_realtime_chat.sql'), 'utf8')

/**
 * 001 must define objects in dependency order so CREATE FUNCTION bodies validate:
 *   extensions → enums → table-less helpers → tables/indexes → views → functions → triggers → RLS/policies
 * 002 appends new tables before its functions; merge order is 001 then 002 then seeds.
 */

function idempotent001(sql) {
  let s = sql
  // Strip old header
  s = s.replace(/^-- ={5,}[\s\S]*?-- ={5,}\n\n/, '')

  // Enums → DO blocks
  s = s.replace(
    /create type public\.(\w+) as enum \(\s*([\s\S]*?)\);/g,
    (_, name, body) => `do $$ begin
  create type public.${name} as enum (
${body}
  );
exception when duplicate_object then null;
end $$;`
  )

  // Tables
  s = s.replace(/create table public\.(\w+)/g, 'create table if not exists public.$1')

  // Indexes
  s = s.replace(/create index (\w+)/g, 'create index if not exists $1')

  // Triggers on tables
  const triggers = [
    'bloom_spaces_updated_at',
    'profiles_updated_at',
    'partner_nicknames_updated_at',
    'tasks_updated_at',
    'events_updated_at',
    'memories_updated_at',
    'notes_updated_at',
    'on_auth_user_created',
    'on_task_completed',
  ]
  for (const t of triggers) {
    s = s.replace(
      new RegExp(`create trigger ${t}\\s`, 'g'),
      `drop trigger if exists ${t} on ${triggerQualifiedTable(t)};\ncreate trigger ${t} `
    )
  }

  // Policies — derive table from each create policy (public.* or storage.objects)
  s = addPolicyDrops(s)

  // Remove 001 versions superseded by 002 (appended later)
  // Only strip the function bodies — triggers and other functions must stay (001 trigger order changed).
  s = s.replace(
    /create or replace function public\.handle_task_completion\(\)[\s\S]*?\$\$;\r?\n\r?\n/,
    ''
  )
  s = s.replace(/create or replace function public\.create_bloom_space[\s\S]*?\$\$;\r?\n\r?\n/g, '')
  s = s.replace(/create or replace function public\.join_bloom_space[\s\S]*?\$\$;\r?\n\r?\n/g, '')
  s = s.replace(
    /(drop policy if exists "tasks_update_assignee_complete" on public\.tasks;\n)?create policy "tasks_update_assignee_complete"[\s\S]*?assignee_id = auth\.uid\(\)\)\n  \);\n/,
    ''
  )

  // Remove 001 task-completion trigger — 002 defines handle_task_completion later in the merged file
  s = s.replace(
    /drop trigger if exists on_task_completed on public\.tasks;\ncreate trigger on_task_completed[\s\S]*?execute function public\.handle_task_completion\(\);\n\n/,
    ''
  )

  return s
}

function triggerQualifiedTable(name) {
  const map = {
    bloom_spaces_updated_at: 'public.bloom_spaces',
    profiles_updated_at: 'public.profiles',
    partner_nicknames_updated_at: 'public.partner_nicknames',
    tasks_updated_at: 'public.tasks',
    events_updated_at: 'public.events',
    memories_updated_at: 'public.memories',
    notes_updated_at: 'public.notes',
    on_auth_user_created: 'auth.users',
    on_task_completed: 'public.tasks',
  }
  return map[name] || 'public.tasks'
}

/** Prepend idempotent drop for each create policy, using the table from the statement. */
function addPolicyDrops(sql) {
  return sql.replace(
    /create policy "([^"]+)"(\s+on\s+(?:public\.\w+|storage\.objects)|\s*\n\s*on\s+(?:public\.\w+|storage\.objects))/g,
    (match, name, rest) => {
      const table = rest.match(/on\s+((?:public\.\w+|storage\.objects))/)[1]
      return `drop policy if exists "${name}" on ${table};\ncreate policy "${name}"${rest}`
    }
  )
}

const header = `-- =============================================================================
-- BLOOM FULL SETUP — Paste this entire file into Supabase SQL Editor and Run
-- Consolidated idempotent schema for the Bloom couples app (001 + 002 merged).
-- Safe to re-run: uses IF NOT EXISTS, DROP POLICY/TRIGGER IF EXISTS, etc.
-- System admin seed runs at the bottom. Optional demo seed is commented after that.
-- =============================================================================

`

const part001 = idempotent001(m001)
let part002 = m002.replace(/^-- ={5,}[\s\S]*?-- ={5,}\n\n/, '-- --- Step 2 extensions (moments, gallery, admin, flower scores) ---\n\n')

const taskCompletionTrigger = `drop trigger if exists on_task_completed on public.tasks;
create trigger on_task_completed
  before update on public.tasks
  for each row execute function public.handle_task_completion();

`

part002 = part002.replace(
  /(create or replace function public\.handle_task_completion\(\)[\s\S]*?\$\$;\r?\n\r?\n)/,
  `$1${taskCompletionTrigger}`
)

const seed = `
-- =============================================================================
-- OPTIONAL DEMO SEED (Moones & Nagham)
-- Uncomment AFTER creating auth users in Dashboard (Authentication → Users):
--   moones@bloom.app / nagham@bloom.app / admin@bloom.app
-- Replace placeholder UUIDs with real auth.users ids from the Dashboard.
-- =============================================================================

/*
-- Example passwords (set in Dashboard when creating users): bloom2024 / bloom-admin

DO $$
DECLARE
  moones_id uuid := '00000000-0000-0000-0000-000000000001'; -- replace
  nagham_id uuid := '00000000-0000-0000-0000-000000000002'; -- replace
  admin_id  uuid := '00000000-0000-0000-0000-000000000003'; -- replace
BEGIN
  INSERT INTO public.admins (id, email, display_name)
  VALUES (admin_id, 'admin@bloom.app', 'Bloom Admin')
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.bloom_spaces (id, name, created_by, invite_code)
  VALUES (moones_id, 'Moones & Nagham', moones_id, 'DEMO2024')
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.bloom_space_members (bloom_space_id, user_id, role, partner_slot)
  VALUES
    (moones_id, moones_id, 'owner', 'partner1'),
    (moones_id, nagham_id, 'member', 'partner2')
  ON CONFLICT (bloom_space_id, user_id) DO NOTHING;

  INSERT INTO public.space_settings (bloom_space_id, is_demo, demo_slug, anniversary)
  VALUES (moones_id, true, 'demo-moones-nagham', 'June 14, 2021')
  ON CONFLICT (bloom_space_id) DO UPDATE SET
    is_demo = true, demo_slug = 'demo-moones-nagham', anniversary = 'June 14, 2021';

  UPDATE public.profiles SET display_name = 'Moones', nickname = 'Moones', active_bloom_space_id = moones_id WHERE id = moones_id;
  UPDATE public.profiles SET display_name = 'Nagham', nickname = 'Nagham', active_bloom_space_id = moones_id WHERE id = nagham_id;

  INSERT INTO public.flower_balances (bloom_space_id, user_id, balance, task_streak)
  VALUES
    (moones_id, moones_id, 30, 0),
    (moones_id, nagham_id, 20, 2)
  ON CONFLICT (bloom_space_id, user_id) DO NOTHING;

  INSERT INTO public.stories (bloom_space_id, author_id, content)
  VALUES (moones_id, nagham_id, 'The day we met, everything changed. I still remember your smile across the room.')
  ON CONFLICT (bloom_space_id, author_id) DO UPDATE SET content = EXCLUDED.content;

  INSERT INTO public.messages (bloom_space_id, sender_id, body, created_at)
  VALUES
    (moones_id, nagham_id, 'Good morning love ☀️', now() - interval '1 hour'),
    (moones_id, moones_id, 'Morning! Coffee is ready.', now() - interval '55 minutes'),
    (moones_id, nagham_id, 'Can''t wait for our weekend trip!', now() - interval '54 minutes');
END $$;
*/
`

const adminSeed = '\n' + m004.replace(/^-- ={5,}[\s\S]*?-- ={5,}\n\n/, '-- --- System admin seed (idempotent) ---\n\n')

const out = header + part001 + '\n' + part002 + adminSeed + seed + '\n' + m006
writeFileSync(join(root, 'supabase/BLOOM_FULL_SETUP.sql'), out)
console.log('Wrote supabase/BLOOM_FULL_SETUP.sql', out.length, 'bytes')
