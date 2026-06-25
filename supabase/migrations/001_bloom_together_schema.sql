-- =============================================================================
-- Bloom Together — Step 1: Supabase Foundation Schema
-- Run BEFORE 002_full_bloom_schema.sql (Supabase SQL Editor or `supabase db push`)
-- Step 2 adds moments, gallery, chat, integer flower scores, admin, and app alignment.
-- =============================================================================

-- Extensions
create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- ENUMS
-- -----------------------------------------------------------------------------

create type public.flower_type as enum (
  'rose',
  'peony',
  'tulip',
  'daisy',
  'cherry_blossom'
);

create type public.task_category as enum (
  'chores',
  'dates',
  'study',
  'self_care',
  'surprise',
  'other'
);

create type public.event_category as enum (
  'date',
  'hangout',
  'study',
  'work',
  'trip',
  'birthday',
  'other'
);

create type public.note_style as enum (
  'sticky',
  'letter',
  'floral_paper'
);

create type public.flower_source as enum (
  'earned',
  'gifted'
);

create type public.notification_type as enum (
  'flower_gifted',
  'flower_earned',
  'task_assigned',
  'event_vote',
  'note_pinned',
  'partner_joined'
);

-- -----------------------------------------------------------------------------
-- HELPERS (no table dependencies — must run before CREATE TABLE)
-- -----------------------------------------------------------------------------

create or replace function public.generate_invite_code()
returns text
language plpgsql
as $$
declare
  chars text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  result text := '';
  i int;
begin
  for i in 1..8 loop
    result := result || substr(chars, floor(random() * length(chars) + 1)::int, 1);
  end loop;
  return result;
end;
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- BLOOM SPACES
-- -----------------------------------------------------------------------------

create table public.bloom_spaces (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  invite_code   text not null unique default public.generate_invite_code(),
  created_by    uuid not null references auth.users (id) on delete cascade,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index bloom_spaces_invite_code_idx on public.bloom_spaces (invite_code);

-- Membership junction (supports future multi-space; couple app uses 1 active space)
create table public.bloom_space_members (
  id              uuid primary key default gen_random_uuid(),
  bloom_space_id  uuid not null references public.bloom_spaces (id) on delete cascade,
  user_id         uuid not null references auth.users (id) on delete cascade,
  role            text not null default 'member' check (role in ('owner', 'member')),
  joined_at       timestamptz not null default now(),
  unique (bloom_space_id, user_id)
);

create index bloom_space_members_user_idx on public.bloom_space_members (user_id);

-- -----------------------------------------------------------------------------
-- PROFILES
-- -----------------------------------------------------------------------------

create table public.profiles (
  id                  uuid primary key references auth.users (id) on delete cascade,
  display_name        text,
  nickname            text,          -- cute name shown in the Bloom Space
  favorite_flower     public.flower_type default 'rose',
  avatar_url          text,
  active_bloom_space_id uuid references public.bloom_spaces (id) on delete set null,
  tasks_completed_counter int not null default 0,  -- 0–3 between flower rewards
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- Partner pet names: "Sarah calls James → Bunny"
create table public.partner_nicknames (
  id              uuid primary key default gen_random_uuid(),
  bloom_space_id  uuid not null references public.bloom_spaces (id) on delete cascade,
  giver_id        uuid not null references auth.users (id) on delete cascade,
  receiver_id     uuid not null references auth.users (id) on delete cascade,
  nickname        text not null,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (bloom_space_id, giver_id, receiver_id)
);

-- -----------------------------------------------------------------------------
-- TASKS (assignee-only completion → flower rewards)
-- -----------------------------------------------------------------------------

create table public.tasks (
  id              uuid primary key default gen_random_uuid(),
  bloom_space_id  uuid not null references public.bloom_spaces (id) on delete cascade,
  title           text not null,
  description     text,
  category        public.task_category not null default 'other',
  assignee_id     uuid not null references auth.users (id) on delete cascade,
  created_by      uuid not null references auth.users (id) on delete cascade,
  is_completed    boolean not null default false,
  completed_at    timestamptz,
  completed_by    uuid references auth.users (id),
  flower_rewarded boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint tasks_assignee_must_complete check (
    is_completed = false or completed_by = assignee_id
  )
);

create index tasks_bloom_space_idx on public.tasks (bloom_space_id);
create index tasks_assignee_idx on public.tasks (assignee_id);

-- -----------------------------------------------------------------------------
-- FLOWERS (inventory + garden)
-- -----------------------------------------------------------------------------

create table public.flowers (
  id              uuid primary key default gen_random_uuid(),
  bloom_space_id  uuid not null references public.bloom_spaces (id) on delete cascade,
  owner_id        uuid not null references auth.users (id) on delete cascade,
  gifted_to_id    uuid references auth.users (id) on delete set null,
  gifted_by_id    uuid references auth.users (id) on delete set null,
  flower_type     public.flower_type not null,
  source          public.flower_source not null default 'earned',
  message         text,
  is_in_garden    boolean not null default true,  -- false = kept in personal inventory only
  created_at      timestamptz not null default now()
);

create index flowers_bloom_space_idx on public.flowers (bloom_space_id);
create index flowers_owner_idx on public.flowers (owner_id);

-- -----------------------------------------------------------------------------
-- CALENDAR & EVENTS
-- -----------------------------------------------------------------------------

create table public.events (
  id              uuid primary key default gen_random_uuid(),
  bloom_space_id  uuid not null references public.bloom_spaces (id) on delete cascade,
  title           text not null,
  description     text,
  category        public.event_category not null default 'other',
  location        text,
  start_time      timestamptz not null,
  end_time        timestamptz not null,
  created_by      uuid not null references auth.users (id) on delete cascade,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint events_valid_range check (end_time > start_time)
);

create index events_bloom_space_time_idx on public.events (bloom_space_id, start_time);

create table public.event_vote_options (
  id          uuid primary key default gen_random_uuid(),
  event_id    uuid not null references public.events (id) on delete cascade,
  label       text not null,
  start_time  timestamptz,
  end_time    timestamptz,
  sort_order  int not null default 0,
  created_at  timestamptz not null default now()
);

create table public.votes (
  id          uuid primary key default gen_random_uuid(),
  option_id   uuid not null references public.event_vote_options (id) on delete cascade,
  user_id     uuid not null references auth.users (id) on delete cascade,
  created_at  timestamptz not null default now(),
  unique (option_id, user_id)
);

-- -----------------------------------------------------------------------------
-- AVAILABILITY
-- -----------------------------------------------------------------------------

create table public.availability (
  id              uuid primary key default gen_random_uuid(),
  bloom_space_id  uuid not null references public.bloom_spaces (id) on delete cascade,
  user_id         uuid not null references auth.users (id) on delete cascade,
  day_of_week     int not null check (day_of_week between 0 and 6), -- 0 = Sunday
  start_time      time not null,
  end_time        time not null,
  created_at      timestamptz not null default now(),
  constraint availability_valid_range check (end_time > start_time)
);

create index availability_space_user_idx on public.availability (bloom_space_id, user_id);

-- -----------------------------------------------------------------------------
-- SCRAPBOOK MEMORIES
-- -----------------------------------------------------------------------------

create table public.memories (
  id              uuid primary key default gen_random_uuid(),
  bloom_space_id  uuid not null references public.bloom_spaces (id) on delete cascade,
  title           text not null,
  story           text,
  memory_date     date,
  location        text,
  favorite_moment text,
  mood_rating     int check (mood_rating between 1 and 5), -- 1–5 flowers
  created_by      uuid not null references auth.users (id) on delete cascade,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index memories_bloom_space_idx on public.memories (bloom_space_id);

create table public.memory_photos (
  id            uuid primary key default gen_random_uuid(),
  memory_id     uuid not null references public.memories (id) on delete cascade,
  storage_path  text not null,  -- supabase.storage path
  sort_order    int not null default 0,
  created_at    timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- LOVE NOTES
-- -----------------------------------------------------------------------------

create table public.notes (
  id              uuid primary key default gen_random_uuid(),
  bloom_space_id  uuid not null references public.bloom_spaces (id) on delete cascade,
  title           text,
  content         text not null,
  style           public.note_style not null default 'sticky',
  is_pinned       boolean not null default false,
  created_by      uuid not null references auth.users (id) on delete cascade,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index notes_bloom_space_idx on public.notes (bloom_space_id);
create index notes_search_idx on public.notes using gin (to_tsvector('english', coalesce(title, '') || ' ' || content));

create table public.note_reactions (
  id          uuid primary key default gen_random_uuid(),
  note_id     uuid not null references public.notes (id) on delete cascade,
  user_id     uuid not null references auth.users (id) on delete cascade,
  created_at  timestamptz not null default now(),
  unique (note_id, user_id)
);

-- -----------------------------------------------------------------------------
-- FOCUS MODE (Pomodoro)
-- -----------------------------------------------------------------------------

create table public.focus_sessions (
  id              uuid primary key default gen_random_uuid(),
  bloom_space_id  uuid not null references public.bloom_spaces (id) on delete cascade,
  user_id         uuid not null references auth.users (id) on delete cascade,
  duration_minutes int not null check (duration_minutes > 0),
  started_at      timestamptz not null default now(),
  ended_at        timestamptz,
  is_active       boolean not null default true
);

create index focus_sessions_active_idx on public.focus_sessions (bloom_space_id, is_active);

-- -----------------------------------------------------------------------------
-- NOTIFICATIONS
-- -----------------------------------------------------------------------------

create table public.notifications (
  id              uuid primary key default gen_random_uuid(),
  bloom_space_id  uuid not null references public.bloom_spaces (id) on delete cascade,
  user_id         uuid not null references auth.users (id) on delete cascade,
  type            public.notification_type not null,
  message         text not null,
  metadata        jsonb default '{}',
  is_read         boolean not null default false,
  created_at      timestamptz not null default now()
);

create index notifications_user_idx on public.notifications (user_id, is_read, created_at desc);

-- -----------------------------------------------------------------------------
-- VIEWS (after all table dependencies)
-- -----------------------------------------------------------------------------

create or replace view public.event_vote_winners as
select distinct on (e.id)
  e.id as event_id,
  o.id as winning_option_id,
  o.label,
  count(v.id) as vote_count
from public.events e
join public.event_vote_options o on o.event_id = e.id
left join public.votes v on v.option_id = o.id
group by e.id, o.id, o.label
order by e.id, count(v.id) desc, o.sort_order;

create or replace view public.mutual_availability as
select
  a.bloom_space_id,
  a.day_of_week,
  greatest(a.start_time, b.start_time) as overlap_start,
  least(a.end_time, b.end_time) as overlap_end,
  a.user_id as user_a,
  b.user_id as user_b
from public.availability a
join public.availability b
  on a.bloom_space_id = b.bloom_space_id
  and a.day_of_week = b.day_of_week
  and a.user_id < b.user_id
where greatest(a.start_time, b.start_time) < least(a.end_time, b.end_time);

-- -----------------------------------------------------------------------------
-- FUNCTIONS (after tables/views they reference)
-- -----------------------------------------------------------------------------

-- Returns bloom_space_ids the current user belongs to
create or replace function public.user_bloom_space_ids()
returns setof uuid
language sql
stable
security definer
set search_path = public
as $$
  select bloom_space_id
  from public.bloom_space_members
  where user_id = auth.uid();
$$;

create or replace function public.is_bloom_space_member(p_space_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.bloom_space_members
    where bloom_space_id = p_space_id
      and user_id = auth.uid()
  );
$$;

-- Rotates flower types: rose → peony → tulip → daisy → cherry_blossom → rose …
create or replace function public.next_flower_type(p_user_id uuid)
returns public.flower_type
language plpgsql
stable
as $$
declare
  earned_count int;
  types public.flower_type[] := array[
    'rose'::public.flower_type,
    'peony'::public.flower_type,
    'tulip'::public.flower_type,
    'daisy'::public.flower_type,
    'cherry_blossom'::public.flower_type
  ];
begin
  select count(*)::int into earned_count
  from public.flowers
  where owner_id = p_user_id
    and source = 'earned';

  return types[(earned_count % array_length(types, 1)) + 1];
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

-- Flower reward: 4 completed tasks by assignee → 1 earned flower (replaced by 002 in full app setup)
create or replace function public.handle_task_completion()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_counter int;
  v_flower  public.flower_type;
begin
  if new.is_completed = true and (old.is_completed is distinct from true) then
    if new.completed_by is distinct from new.assignee_id then
      raise exception 'Only the assignee can complete this task';
    end if;

    update public.profiles
    set tasks_completed_counter = tasks_completed_counter + 1
    where id = new.assignee_id
    returning tasks_completed_counter into v_counter;

    if v_counter >= 4 then
      v_flower := public.next_flower_type(new.assignee_id);

      insert into public.flowers (
        bloom_space_id, owner_id, flower_type, source, message
      ) values (
        new.bloom_space_id, new.assignee_id, v_flower, 'earned',
        'Grown from completing 4 tasks 🌸'
      );

      update public.profiles
      set tasks_completed_counter = 0
      where id = new.assignee_id;

      new.flower_rewarded := true;

      insert into public.notifications (bloom_space_id, user_id, type, message, metadata)
      select
        new.bloom_space_id, m.user_id, 'flower_earned',
        coalesce(p.nickname, p.display_name, 'Your partner') || ' grew a ' || v_flower::text || '!',
        jsonb_build_object('flower_type', v_flower, 'owner_id', new.assignee_id)
      from public.bloom_space_members m
      join public.profiles p on p.id = new.assignee_id
      where m.bloom_space_id = new.bloom_space_id
        and m.user_id <> new.assignee_id;
    end if;
  end if;

  return new;
end;
$$;

-- Gift a flower from inventory to partner
create or replace function public.gift_flower(
  p_flower_id uuid,
  p_message text default null
)
returns public.flowers
language plpgsql
security definer
set search_path = public
as $$
declare
  v_flower public.flowers;
  v_partner_id uuid;
  v_giver_name text;
begin
  select * into v_flower
  from public.flowers
  where id = p_flower_id
    and owner_id = auth.uid()
    and gifted_to_id is null
  for update;

  if not found then
    raise exception 'Flower not found or already gifted';
  end if;

  if not public.is_bloom_space_member(v_flower.bloom_space_id) then
    raise exception 'Not a member of this Bloom Space';
  end if;

  select m.user_id into v_partner_id
  from public.bloom_space_members m
  where m.bloom_space_id = v_flower.bloom_space_id
    and m.user_id <> auth.uid()
  limit 1;

  if v_partner_id is null then
    raise exception 'No partner found in this Bloom Space';
  end if;

  update public.flowers
  set
    gifted_to_id = v_partner_id,
    gifted_by_id = auth.uid(),
    source = 'gifted',
    message = coalesce(p_message, message),
    is_in_garden = true
  where id = p_flower_id
  returning * into v_flower;

  select coalesce(nickname, display_name, 'Someone') into v_giver_name
  from public.profiles where id = auth.uid();

  insert into public.notifications (bloom_space_id, user_id, type, message, metadata)
  values (
    v_flower.bloom_space_id,
    v_partner_id,
    'flower_gifted',
    v_giver_name || ' gifted you a ' || v_flower.flower_type::text || ' 🎀',
    jsonb_build_object('flower_id', v_flower.id, 'flower_type', v_flower.flower_type)
  );

  return v_flower;
end;
$$;

-- -----------------------------------------------------------------------------
-- BLOOM SPACE RPCs (Create / Join)
-- -----------------------------------------------------------------------------

create or replace function public.create_bloom_space(p_name text)
returns public.bloom_spaces
language plpgsql
security definer
set search_path = public
as $$
declare
  v_space public.bloom_spaces;
begin
  insert into public.bloom_spaces (name, created_by)
  values (p_name, auth.uid())
  returning * into v_space;

  insert into public.bloom_space_members (bloom_space_id, user_id, role)
  values (v_space.id, auth.uid(), 'owner');

  update public.profiles
  set active_bloom_space_id = v_space.id
  where id = auth.uid();

  return v_space;
end;
$$;

create or replace function public.join_bloom_space(p_invite_code text)
returns public.bloom_spaces
language plpgsql
security definer
set search_path = public
as $$
declare
  v_space public.bloom_spaces;
  v_member_count int;
begin
  select * into v_space
  from public.bloom_spaces
  where upper(invite_code) = upper(trim(p_invite_code));

  if not found then
    raise exception 'Invalid invite code';
  end if;

  select count(*) into v_member_count
  from public.bloom_space_members
  where bloom_space_id = v_space.id;

  if v_member_count >= 2 then
    raise exception 'This Bloom Space is full (couples only)';
  end if;

  insert into public.bloom_space_members (bloom_space_id, user_id, role)
  values (v_space.id, auth.uid(), 'member')
  on conflict do nothing;

  update public.profiles
  set active_bloom_space_id = v_space.id
  where id = auth.uid();

  insert into public.notifications (bloom_space_id, user_id, type, message)
  select
    v_space.id,
    m.user_id,
    'partner_joined',
    coalesce(p.nickname, p.display_name, 'Your partner') || ' joined your Bloom Space!'
  from public.bloom_space_members m
  join public.profiles p on p.id = auth.uid()
  where m.bloom_space_id = v_space.id
    and m.user_id <> auth.uid();

  return v_space;
end;
$$;

-- -----------------------------------------------------------------------------
-- TRIGGERS (after functions they call)
-- -----------------------------------------------------------------------------

create trigger bloom_spaces_updated_at
  before update on public.bloom_spaces
  for each row execute function public.set_updated_at();

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger partner_nicknames_updated_at
  before update on public.partner_nicknames
  for each row execute function public.set_updated_at();

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create trigger tasks_updated_at
  before update on public.tasks
  for each row execute function public.set_updated_at();

create trigger on_task_completed
  before update on public.tasks
  for each row execute function public.handle_task_completion();

create trigger events_updated_at
  before update on public.events
  for each row execute function public.set_updated_at();

create trigger memories_updated_at
  before update on public.memories
  for each row execute function public.set_updated_at();

create trigger notes_updated_at
  before update on public.notes
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- ROW LEVEL SECURITY
-- -----------------------------------------------------------------------------

alter table public.bloom_spaces enable row level security;
alter table public.bloom_space_members enable row level security;
alter table public.profiles enable row level security;
alter table public.partner_nicknames enable row level security;
alter table public.tasks enable row level security;
alter table public.flowers enable row level security;
alter table public.events enable row level security;
alter table public.event_vote_options enable row level security;
alter table public.votes enable row level security;
alter table public.availability enable row level security;
alter table public.memories enable row level security;
alter table public.memory_photos enable row level security;
alter table public.notes enable row level security;
alter table public.note_reactions enable row level security;
alter table public.focus_sessions enable row level security;
alter table public.notifications enable row level security;

-- Profiles: read own + bloom space partners; update own
create policy "profiles_select_own_and_partner"
  on public.profiles for select
  using (
    id = auth.uid()
    or id in (
      select m2.user_id
      from public.bloom_space_members m1
      join public.bloom_space_members m2 on m2.bloom_space_id = m1.bloom_space_id
      where m1.user_id = auth.uid()
    )
  );

create policy "profiles_update_own"
  on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid());

-- Bloom spaces: members only
create policy "bloom_spaces_select_member"
  on public.bloom_spaces for select
  using (public.is_bloom_space_member(id));

create policy "bloom_spaces_insert_authenticated"
  on public.bloom_spaces for insert
  with check (created_by = auth.uid());

-- Members
create policy "members_select_same_space"
  on public.bloom_space_members for select
  using (public.is_bloom_space_member(bloom_space_id));

create policy "members_insert_self"
  on public.bloom_space_members for insert
  with check (user_id = auth.uid());

-- Partner nicknames
create policy "nicknames_select_space"
  on public.partner_nicknames for select
  using (public.is_bloom_space_member(bloom_space_id));

create policy "nicknames_manage_own"
  on public.partner_nicknames for all
  using (giver_id = auth.uid())
  with check (giver_id = auth.uid() and public.is_bloom_space_member(bloom_space_id));

-- Generic space-scoped policy helper macro pattern for data tables
-- TASKS
create policy "tasks_select_space" on public.tasks for select
  using (public.is_bloom_space_member(bloom_space_id));
create policy "tasks_insert_space" on public.tasks for insert
  with check (public.is_bloom_space_member(bloom_space_id) and created_by = auth.uid());
create policy "tasks_update_assignee_complete" on public.tasks for update
  using (public.is_bloom_space_member(bloom_space_id))
  with check (
    -- assignee completes; creator can edit if not completed
    (is_completed = false and (created_by = auth.uid() or assignee_id = auth.uid()))
    or (is_completed = true and completed_by = auth.uid() and assignee_id = auth.uid())
  );
create policy "tasks_delete_creator" on public.tasks for delete
  using (created_by = auth.uid());

-- FLOWERS
create policy "flowers_select_space" on public.flowers for select
  using (public.is_bloom_space_member(bloom_space_id));
create policy "flowers_insert_earned" on public.flowers for insert
  with check (public.is_bloom_space_member(bloom_space_id));

-- EVENTS
create policy "events_all_space" on public.events for all
  using (public.is_bloom_space_member(bloom_space_id))
  with check (public.is_bloom_space_member(bloom_space_id));

-- VOTE OPTIONS (via event membership)
create policy "vote_options_select" on public.event_vote_options for select
  using (exists (
    select 1 from public.events e
    where e.id = event_id and public.is_bloom_space_member(e.bloom_space_id)
  ));
create policy "vote_options_manage" on public.event_vote_options for all
  using (exists (
    select 1 from public.events e
    where e.id = event_id and public.is_bloom_space_member(e.bloom_space_id)
  ));

-- VOTES
create policy "votes_select" on public.votes for select
  using (exists (
    select 1 from public.event_vote_options o
    join public.events e on e.id = o.event_id
    where o.id = option_id and public.is_bloom_space_member(e.bloom_space_id)
  ));
create policy "votes_upsert_own" on public.votes for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- AVAILABILITY
create policy "availability_all_own" on public.availability for all
  using (user_id = auth.uid() and public.is_bloom_space_member(bloom_space_id))
  with check (user_id = auth.uid() and public.is_bloom_space_member(bloom_space_id));
create policy "availability_select_partner" on public.availability for select
  using (public.is_bloom_space_member(bloom_space_id));

-- MEMORIES
create policy "memories_all_space" on public.memories for all
  using (public.is_bloom_space_member(bloom_space_id))
  with check (public.is_bloom_space_member(bloom_space_id));

create policy "memory_photos_all" on public.memory_photos for all
  using (exists (
    select 1 from public.memories m
    where m.id = memory_id and public.is_bloom_space_member(m.bloom_space_id)
  ));

-- NOTES
create policy "notes_all_space" on public.notes for all
  using (public.is_bloom_space_member(bloom_space_id))
  with check (public.is_bloom_space_member(bloom_space_id));

create policy "note_reactions_all" on public.note_reactions for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- FOCUS SESSIONS
create policy "focus_all_space" on public.focus_sessions for all
  using (public.is_bloom_space_member(bloom_space_id))
  with check (user_id = auth.uid());

-- NOTIFICATIONS
create policy "notifications_own" on public.notifications for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- -----------------------------------------------------------------------------
-- STORAGE (scrapbook photos — run in Dashboard or include if storage API available)
-- Bucket: memory-photos (private, RLS via policies)
-- -----------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('memory-photos', 'memory-photos', false)
on conflict (id) do nothing;

create policy "memory_photos_upload"
  on storage.objects for insert
  with check (
    bucket_id = 'memory-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "memory_photos_read_space"
  on storage.objects for select
  using (
    bucket_id = 'memory-photos'
    and auth.uid()::text = (storage.foldername(name))[1]
    -- Extend: join memory_photos table for partner read access
  );

-- -----------------------------------------------------------------------------
-- GRANTS
-- -----------------------------------------------------------------------------

grant usage on schema public to anon, authenticated;
grant all on all tables in schema public to authenticated;
-- create_bloom_space / join_bloom_space / gift_flowers grants are in 002 (after those RPCs are defined)
grant select on public.mutual_availability to authenticated;
grant select on public.event_vote_winners to authenticated;
