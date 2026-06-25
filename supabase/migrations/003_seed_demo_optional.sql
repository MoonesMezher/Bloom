-- =============================================================================
-- Bloom Together — Optional demo seed (Moones & Nagham)
-- Uncomment and run AFTER 001 + 002 once auth users exist.
-- Requires service-role or manual auth.users creation for partner emails.
-- =============================================================================

/*
-- 1. Create auth users in Supabase Dashboard (Authentication → Users):
--    moones@bloom.app / nagham@bloom.app  (passwords set by admin)

-- 2. Replace these UUIDs with real auth.users ids:
-- \set moones_id '00000000-0000-0000-0000-000000000001'
-- \set nagham_id '00000000-0000-0000-0000-000000000002'
-- \set admin_id  '00000000-0000-0000-0000-000000000003'

insert into public.admins (id, email, display_name)
values (:'admin_id', 'admin@bloom.app', 'Bloom Admin')
on conflict (id) do nothing;

insert into public.bloom_spaces (id, name, created_by, invite_code)
values (
  'a1111111-1111-1111-1111-111111111111',
  'Moones & Nagham',
  :'moones_id',
  'DEMO2024'
)
on conflict (id) do nothing;

insert into public.bloom_space_members (bloom_space_id, user_id, role, partner_slot)
values
  ('a1111111-1111-1111-1111-111111111111', :'moones_id', 'owner', 'partner1'),
  ('a1111111-1111-1111-1111-111111111111', :'nagham_id', 'member', 'partner2')
on conflict do nothing;

update public.space_settings
set is_demo = true, demo_slug = 'demo-moones-nagham', anniversary = 'June 14, 2021'
where bloom_space_id = 'a1111111-1111-1111-1111-111111111111';

update public.profiles set display_name = 'Moones', nickname = 'Moones', active_bloom_space_id = 'a1111111-1111-1111-1111-111111111111' where id = :'moones_id';
update public.profiles set display_name = 'Nagham', nickname = 'Nagham', active_bloom_space_id = 'a1111111-1111-1111-1111-111111111111' where id = :'nagham_id';

insert into public.flower_balances (bloom_space_id, user_id, balance, task_streak)
values
  ('a1111111-1111-1111-1111-111111111111', :'moones_id', 30, 0),
  ('a1111111-1111-1111-1111-111111111111', :'nagham_id', 20, 2)
on conflict do nothing;

insert into public.stories (bloom_space_id, author_id, content)
values
  ('a1111111-1111-1111-1111-111111111111', :'nagham_id', 'The day we met, everything changed. I still remember your smile across the room.')
on conflict (bloom_space_id, author_id) do update set content = excluded.content;

insert into public.messages (bloom_space_id, sender_id, body, created_at)
values
  ('a1111111-1111-1111-1111-111111111111', :'nagham_id', 'Good morning love ☀️', now() - interval '1 hour'),
  ('a1111111-1111-1111-1111-111111111111', :'moones_id', 'Morning! Coffee is ready.', now() - interval '55 minutes'),
  ('a1111111-1111-1111-1111-111111111111', :'nagham_id', 'Can''t wait for our weekend trip!', now() - interval '54 minutes');
*/
