-- =============================================================================
-- Bloom Together — Step 2: Full App Schema (extends 001_bloom_together_schema.sql)
-- Aligns Supabase with the Vite+React localStorage MVP:
--   • SaaS admin + couple Bloom Spaces (2 partners)
--   • Integer flower scores (4 completed tasks → +25 flowers)
--   • Moments, gallery, tasks (todo/doing/done), notes/quotes, chat, stories
--   • Likes & comments, notifications, space settings
-- Run after 001 in Supabase SQL Editor or via `supabase db push`
-- =============================================================================

-- -----------------------------------------------------------------------------
-- ENUMS (idempotent)
-- -----------------------------------------------------------------------------

do $$ begin
  create type public.member_role as enum ('partner1', 'partner2');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.task_status as enum ('todo', 'doing', 'done');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.note_type as enum ('note', 'quote');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.moment_kind as enum ('photo', 'quote');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.moment_author as enum ('me', 'partner', 'us');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.like_target as enum ('moment', 'gallery', 'message');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.flower_tx_type as enum ('earned', 'gifted', 'admin_adjust');
exception when duplicate_object then null;
end $$;

-- Extend notification_type from 001 with app notification kinds
alter type public.notification_type add value if not exists 'moment_added';
alter type public.notification_type add value if not exists 'task_completed';
alter type public.notification_type add value if not exists 'chat_message';
alter type public.notification_type add value if not exists 'gallery_activity';
alter type public.notification_type add value if not exists 'story_updated';
alter type public.notification_type add value if not exists 'profile_updated';
alter type public.notification_type add value if not exists 'comment_added';
alter type public.notification_type add value if not exists 'like_added';

-- App constant: flowers awarded per 4-task streak (see AppDataContext.jsx)
create or replace function public.flowers_per_4_tasks()
returns int
language sql
immutable
as $$ select 25; $$;

-- -----------------------------------------------------------------------------
-- ADMIN (SaaS operator — separate from couple partners)
-- -----------------------------------------------------------------------------

comment on schema public is 'Bloom couples app — shared schema for partners and SaaS admins';

create table if not exists public.admins (
  id            uuid primary key references auth.users (id) on delete cascade,
  email         text not null unique,
  display_name  text,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists admins_email_idx on public.admins (email);

drop trigger if exists admins_updated_at on public.admins;
create trigger admins_updated_at
  before update on public.admins
  for each row execute function public.set_updated_at();

comment on table public.admins is
  'SaaS operators who create and manage Bloom Spaces. Links to auth.users.';

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where id = auth.uid() and is_active = true
  );
$$;

-- -----------------------------------------------------------------------------
-- SPACE MEMBERS alias + partner slots (app: partner1 / partner2)
-- -----------------------------------------------------------------------------

comment on table public.bloom_space_members is
  'Couple partners in a Bloom Space (max 2). App alias: space_members.';

-- Readable alias matching app terminology
create or replace view public.space_members as
select
  id,
  bloom_space_id,
  user_id,
  role,
  joined_at
from public.bloom_space_members;

comment on view public.space_members is
  'View alias for bloom_space_members — one row per partner in a space.';

alter table public.bloom_space_members
  add column if not exists partner_slot public.member_role;

-- Backfill partner_slot from legacy owner/member roles when unset
update public.bloom_space_members m
set partner_slot = sub.slot
from (
  select
    id,
    case row_number() over (partition by bloom_space_id order by joined_at, id)
      when 1 then 'partner1'::public.member_role
      else 'partner2'::public.member_role
    end as slot
  from public.bloom_space_members
  where partner_slot is null
) sub
where m.id = sub.id;

create unique index if not exists bloom_space_members_slot_unique
  on public.bloom_space_members (bloom_space_id, partner_slot)
  where partner_slot is not null;

-- PostgREST: embed profiles on bloom_space_members (user_id → profiles.id)
do $$ begin
  alter table public.bloom_space_members
    add constraint bloom_space_members_user_id_profile_fkey
    foreign key (user_id) references public.profiles (id) on delete cascade;
exception
  when duplicate_object then null;
end $$;

-- -----------------------------------------------------------------------------
-- SPACE SETTINGS (shared prefs per couple space)
-- -----------------------------------------------------------------------------

create table if not exists public.space_settings (
  bloom_space_id              uuid primary key references public.bloom_spaces (id) on delete cascade,
  push_enabled                boolean not null default true,
  partner_notifications_enabled boolean not null default true,
  sounds_enabled              boolean not null default true,
  app_lock                    boolean not null default false,
  theme_prefs                 jsonb not null default '{}',
  anniversary                 text,
  is_demo                     boolean not null default false,
  demo_slug                   text,
  created_at                  timestamptz not null default now(),
  updated_at                  timestamptz not null default now()
);

create unique index if not exists space_settings_demo_slug_idx
  on public.space_settings (demo_slug)
  where demo_slug is not null;

drop trigger if exists space_settings_updated_at on public.space_settings;
create trigger space_settings_updated_at
  before update on public.space_settings
  for each row execute function public.set_updated_at();

comment on table public.space_settings is
  'Per-space settings: notifications, sounds, theme, anniversary. Maps to app settings object.';

-- Auto-create default settings when a space is created
create or replace function public.handle_new_bloom_space_settings()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.space_settings (bloom_space_id)
  values (new.id)
  on conflict (bloom_space_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_bloom_space_created_settings on public.bloom_spaces;
create trigger on_bloom_space_created_settings
  after insert on public.bloom_spaces
  for each row execute function public.handle_new_bloom_space_settings();

-- Backfill settings for spaces created in 001
insert into public.space_settings (bloom_space_id)
select id from public.bloom_spaces
on conflict (bloom_space_id) do nothing;

-- -----------------------------------------------------------------------------
-- FLOWER BALANCES + TRANSACTIONS (integer score — matches app flowers.me/partner)
-- -----------------------------------------------------------------------------

create table if not exists public.flower_balances (
  bloom_space_id  uuid not null references public.bloom_spaces (id) on delete cascade,
  user_id         uuid not null references auth.users (id) on delete cascade,
  balance         int not null default 0 check (balance >= 0),
  task_streak     int not null default 0 check (task_streak between 0 and 3),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  primary key (bloom_space_id, user_id)
);

create index if not exists flower_balances_user_idx on public.flower_balances (user_id);

drop trigger if exists flower_balances_updated_at on public.flower_balances;
create trigger flower_balances_updated_at
  before update on public.flower_balances
  for each row execute function public.set_updated_at();

comment on table public.flower_balances is
  'Per-partner flower score and 0–3 task streak toward next +10 reward.';

create table if not exists public.flower_transactions (
  id              uuid primary key default gen_random_uuid(),
  bloom_space_id  uuid not null references public.bloom_spaces (id) on delete cascade,
  user_id         uuid not null references auth.users (id) on delete cascade,
  counterparty_id uuid references auth.users (id) on delete set null,
  amount          int not null check (amount > 0),
  tx_type         public.flower_tx_type not null,
  message         text,
  task_id         uuid references public.tasks (id) on delete set null,
  metadata        jsonb not null default '{}',
  created_at      timestamptz not null default now()
);

create index if not exists flower_transactions_space_idx
  on public.flower_transactions (bloom_space_id, created_at desc);
create index if not exists flower_transactions_user_idx
  on public.flower_transactions (user_id, created_at desc);

comment on table public.flower_transactions is
  'Ledger of earned, gifted, and admin-adjusted flower transfers.';

-- Ensure balance row exists for a member
create or replace function public.ensure_flower_balance(
  p_space_id uuid,
  p_user_id uuid
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.flower_balances (bloom_space_id, user_id)
  values (p_space_id, p_user_id)
  on conflict (bloom_space_id, user_id) do nothing;
end;
$$;

-- Gift N flowers to partner (matches giftFlowers in AppDataContext)
create or replace function public.gift_flowers(
  p_space_id uuid,
  p_amount int,
  p_message text default null
)
returns public.flower_transactions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_partner_id uuid;
  v_balance int;
  v_tx public.flower_transactions;
  v_giver_name text;
begin
  if p_amount is null or p_amount < 1 then
    raise exception 'Amount must be at least 1 flower';
  end if;

  if not public.is_bloom_space_member(p_space_id) then
    raise exception 'Not a member of this Bloom Space';
  end if;

  perform public.ensure_flower_balance(p_space_id, auth.uid());

  select balance into v_balance
  from public.flower_balances
  where bloom_space_id = p_space_id and user_id = auth.uid()
  for update;

  if v_balance < p_amount then
    raise exception 'Not enough flowers';
  end if;

  select m.user_id into v_partner_id
  from public.bloom_space_members m
  where m.bloom_space_id = p_space_id and m.user_id <> auth.uid()
  limit 1;

  if v_partner_id is null then
    raise exception 'No partner found in this Bloom Space';
  end if;

  perform public.ensure_flower_balance(p_space_id, v_partner_id);

  update public.flower_balances
  set balance = balance - p_amount
  where bloom_space_id = p_space_id and user_id = auth.uid();

  update public.flower_balances
  set balance = balance + p_amount
  where bloom_space_id = p_space_id and user_id = v_partner_id;

  insert into public.flower_transactions (
    bloom_space_id, user_id, counterparty_id, amount, tx_type, message
  ) values (
    p_space_id, auth.uid(), v_partner_id, p_amount, 'gifted', p_message
  ) returning * into v_tx;

  select coalesce(nickname, display_name, 'Someone') into v_giver_name
  from public.profiles where id = auth.uid();

  insert into public.notifications (bloom_space_id, user_id, type, message, metadata, link_path, actor_id)
  values (
    p_space_id,
    v_partner_id,
    'flower_gifted',
    v_giver_name || ' gifted you ' || p_amount || ' flowers',
    jsonb_build_object('amount', p_amount, 'from_user_id', auth.uid()),
    '/dashboard',
    auth.uid()
  );

  return v_tx;
end;
$$;

-- -----------------------------------------------------------------------------
-- TASKS — align with app kanban (todo / doing / done)
-- -----------------------------------------------------------------------------

alter table public.tasks
  add column if not exists status public.task_status not null default 'todo',
  add column if not exists subtitle text,
  add column if not exists tag text check (tag is null or tag in ('me', 'partner', 'us')),
  add column if not exists due_label text,
  add column if not exists sort_order int not null default 0,
  add column if not exists is_completed boolean not null default false,
  add column if not exists completed_at timestamptz,
  add column if not exists completed_by uuid references auth.users (id) on delete set null,
  add column if not exists flower_rewarded boolean not null default false;

-- Sync legacy is_completed → status
update public.tasks
set status = 'done'
where is_completed = true and status <> 'done';

update public.tasks
set status = 'todo'
where is_completed = false and status = 'done';

create index if not exists tasks_status_idx on public.tasks (bloom_space_id, status);

comment on column public.tasks.status is 'Kanban column: todo, doing, or done.';
comment on column public.tasks.tag is 'Assignee tag shown in UI: me, partner, or us.';

-- Kanban-friendly task update policy (replaces 001 assignee-only check)
drop policy if exists "tasks_update_assignee_complete" on public.tasks;
drop policy if exists "tasks_update_space" on public.tasks;
create policy "tasks_update_space" on public.tasks for update
  using (public.is_bloom_space_member(bloom_space_id))
  with check (
    public.is_bloom_space_member(bloom_space_id)
    and (
      (status <> 'done' and (created_by = auth.uid() or assignee_id = auth.uid()))
      or (status = 'done' and completed_by = auth.uid() and assignee_id = auth.uid())
    )
  );

-- Replace flower reward trigger: 4 completed tasks → +25 flowers (app logic)
create or replace function public.handle_task_completion()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_streak int;
  v_reward int;
  v_partner_id uuid;
  v_actor_name text;
begin
  -- Transition into done (by assignee)
  if new.status = 'done'
     and (old.status is distinct from 'done')
  then
    if new.completed_by is distinct from new.assignee_id then
      raise exception 'Only the assignee can complete this task';
    end if;

    new.is_completed := true;
    new.completed_at := coalesce(new.completed_at, now());

    perform public.ensure_flower_balance(new.bloom_space_id, new.assignee_id);

    update public.flower_balances
    set task_streak = task_streak + 1
    where bloom_space_id = new.bloom_space_id
      and user_id = new.assignee_id
    returning task_streak into v_streak;

    v_reward := public.flowers_per_4_tasks();

    if v_streak >= 4 then
      update public.flower_balances
      set
        balance = balance + v_reward,
        task_streak = 0
      where bloom_space_id = new.bloom_space_id
        and user_id = new.assignee_id;

      insert into public.flower_transactions (
        bloom_space_id, user_id, amount, tx_type, message, task_id
      ) values (
        new.bloom_space_id,
        new.assignee_id,
        v_reward,
        'earned',
        'Grown from completing 4 tasks',
        new.id
      );

      new.flower_rewarded := true;

      select coalesce(nickname, display_name, 'Your partner') into v_actor_name
      from public.profiles where id = new.assignee_id;

      insert into public.notifications (bloom_space_id, user_id, type, message, metadata, link_path, actor_id)
      select
        new.bloom_space_id,
        m.user_id,
        'flower_earned',
        v_actor_name || ' earned ' || v_reward || ' flowers!',
        jsonb_build_object('amount', v_reward, 'owner_id', new.assignee_id),
        '/dashboard',
        new.assignee_id
      from public.bloom_space_members m
      where m.bloom_space_id = new.bloom_space_id
        and m.user_id <> new.assignee_id;
    else
      -- Notify partner of single task completion
      select coalesce(nickname, display_name, 'Your partner') into v_actor_name
      from public.profiles where id = new.assignee_id;

      insert into public.notifications (bloom_space_id, user_id, type, message, metadata, link_path, actor_id)
      select
        new.bloom_space_id,
        m.user_id,
        'task_completed',
        v_actor_name || ' completed a task',
        jsonb_build_object('task_id', new.id, 'task_title', new.title),
        '/tasks',
        new.assignee_id
      from public.bloom_space_members m
      where m.bloom_space_id = new.bloom_space_id
        and m.user_id <> new.assignee_id;
    end if;
  end if;

  -- Moving out of done does not reverse rewards
  if new.status <> 'done' and old.status = 'done' then
    new.is_completed := false;
    new.completed_at := null;
    new.completed_by := null;
  end if;

  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- MOMENTS (photo journal + quote cards)
-- -----------------------------------------------------------------------------

create table if not exists public.moments (
  id              uuid primary key default gen_random_uuid(),
  bloom_space_id  uuid not null references public.bloom_spaces (id) on delete cascade,
  kind            public.moment_kind not null default 'photo',
  title           text,
  body            text,
  moment_date     date,
  image_url       text,
  storage_path    text,
  author          public.moment_author,
  aspect_ratio    text,
  is_hidden       boolean not null default false,
  like_count      int not null default 0,
  created_by      uuid not null references auth.users (id) on delete cascade,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists moments_space_date_idx
  on public.moments (bloom_space_id, moment_date desc nulls last, created_at desc);
create index if not exists moments_search_idx
  on public.moments using gin (to_tsvector('english', coalesce(title, '') || ' ' || coalesce(body, '')));

drop trigger if exists moments_updated_at on public.moments;
create trigger moments_updated_at
  before update on public.moments
  for each row execute function public.set_updated_at();

comment on table public.moments is
  'Shared moment cards — photos or quote-style entries with likes/comments.';

-- -----------------------------------------------------------------------------
-- GALLERY
-- -----------------------------------------------------------------------------

create table if not exists public.gallery_images (
  id              uuid primary key default gen_random_uuid(),
  bloom_space_id  uuid not null references public.bloom_spaces (id) on delete cascade,
  title           text not null,
  location        text,
  captured_at     date,
  image_url       text,
  storage_path    text,
  is_tall         boolean not null default false,
  is_medium       boolean not null default false,
  like_count      int not null default 0,
  created_by      uuid not null references auth.users (id) on delete cascade,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists gallery_images_space_idx
  on public.gallery_images (bloom_space_id, captured_at desc nulls last);

drop trigger if exists gallery_images_updated_at on public.gallery_images;
create trigger gallery_images_updated_at
  before update on public.gallery_images
  for each row execute function public.set_updated_at();

comment on table public.gallery_images is
  'Photo gallery grid — separate from timeline moments.';

-- -----------------------------------------------------------------------------
-- LIKES & COMMENTS (moments + gallery)
-- -----------------------------------------------------------------------------

create table if not exists public.likes (
  id              uuid primary key default gen_random_uuid(),
  bloom_space_id  uuid not null references public.bloom_spaces (id) on delete cascade,
  user_id         uuid not null references auth.users (id) on delete cascade,
  target_type     public.like_target not null,
  target_id       uuid not null,
  created_at      timestamptz not null default now(),
  unique (user_id, target_type, target_id)
);

create index if not exists likes_target_idx
  on public.likes (target_type, target_id);

comment on table public.likes is
  'Per-user likes on moments or gallery_images.';

create table if not exists public.comments (
  id              uuid primary key default gen_random_uuid(),
  bloom_space_id  uuid not null references public.bloom_spaces (id) on delete cascade,
  user_id         uuid not null references auth.users (id) on delete cascade,
  target_type     public.like_target not null,
  target_id       uuid not null,
  body            text not null,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists comments_target_idx
  on public.comments (target_type, target_id, created_at);

drop trigger if exists comments_updated_at on public.comments;
create trigger comments_updated_at
  before update on public.comments
  for each row execute function public.set_updated_at();

comment on table public.comments is
  'Comments on moments or gallery_images.';

-- Maintain denormalized like_count
create or replace function public.sync_like_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    if new.target_type = 'moment' then
      update public.moments set like_count = like_count + 1 where id = new.target_id;
    elsif new.target_type = 'gallery' then
      update public.gallery_images set like_count = like_count + 1 where id = new.target_id;
    end if;
    return new;
  elsif tg_op = 'DELETE' then
    if old.target_type = 'moment' then
      update public.moments set like_count = greatest(like_count - 1, 0) where id = old.target_id;
    elsif old.target_type = 'gallery' then
      update public.gallery_images set like_count = greatest(like_count - 1, 0) where id = old.target_id;
    end if;
    return old;
  end if;
  return null;
end;
$$;

drop trigger if exists likes_count_sync on public.likes;
create trigger likes_count_sync
  after insert or delete on public.likes
  for each row execute function public.sync_like_count();

-- Partner notifications for likes/comments
create or replace function public.notify_partner_on_social()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor_name text;
  v_label text;
  v_notif_type public.notification_type;
  v_message text;
  v_link_path text;
begin
  select coalesce(nickname, display_name, 'Your partner') into v_actor_name
  from public.profiles where id = new.user_id;

  if tg_table_name = 'likes' then
    v_notif_type := 'like_added';
    v_label := case new.target_type when 'moment' then 'moment' else 'photo' end;
    v_message := v_actor_name || ' loved a ' || v_label;
    v_link_path := case new.target_type when 'moment' then '/moments' else '/gallery' end;
  else
    v_notif_type := 'comment_added';
    v_label := case new.target_type when 'moment' then 'moment' else 'photo' end;
    v_message := v_actor_name || ' commented on a ' || v_label;
    v_link_path := case new.target_type when 'moment' then '/moments' else '/gallery' end;
  end if;

  insert into public.notifications (bloom_space_id, user_id, type, message, metadata, link_path, actor_id)
  select
    new.bloom_space_id,
    m.user_id,
    v_notif_type,
    v_message,
    jsonb_build_object(
      'target_type', new.target_type,
      'target_id', new.target_id,
      'actor_id', new.user_id
    ),
    v_link_path,
    new.user_id
  from public.bloom_space_members m
  join public.space_settings s on s.bloom_space_id = new.bloom_space_id
  where m.bloom_space_id = new.bloom_space_id
    and m.user_id <> new.user_id
    and s.partner_notifications_enabled = true;

  return new;
end;
$$;

drop trigger if exists likes_notify_partner on public.likes;
create trigger likes_notify_partner
  after insert on public.likes
  for each row execute function public.notify_partner_on_social();

drop trigger if exists comments_notify_partner on public.comments;
create trigger comments_notify_partner
  after insert on public.comments
  for each row execute function public.notify_partner_on_social();

-- -----------------------------------------------------------------------------
-- CHAT MESSAGES
-- -----------------------------------------------------------------------------

create table if not exists public.messages (
  id              uuid primary key default gen_random_uuid(),
  bloom_space_id  uuid not null references public.bloom_spaces (id) on delete cascade,
  sender_id       uuid not null references auth.users (id) on delete cascade,
  body            text not null,
  created_at      timestamptz not null default now()
);

create index if not exists messages_space_time_idx
  on public.messages (bloom_space_id, created_at);

comment on table public.messages is
  'In-app couple chat thread per Bloom Space.';

create or replace function public.notify_partner_on_message()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_sender_name text;
begin
  select coalesce(nickname, display_name, 'Your partner') into v_sender_name
  from public.profiles where id = new.sender_id;

  insert into public.notifications (bloom_space_id, user_id, type, message, metadata, link_path, actor_id)
  select
    new.bloom_space_id,
    m.user_id,
    'chat_message',
    'New message from ' || v_sender_name,
    jsonb_build_object('message_id', new.id),
    '/chat',
    new.sender_id
  from public.bloom_space_members m
  join public.space_settings s on s.bloom_space_id = new.bloom_space_id
  where m.bloom_space_id = new.bloom_space_id
    and m.user_id <> new.sender_id
    and s.partner_notifications_enabled = true;

  return new;
end;
$$;

drop trigger if exists messages_notify_partner on public.messages;
create trigger messages_notify_partner
  after insert on public.messages
  for each row execute function public.notify_partner_on_message();

-- -----------------------------------------------------------------------------
-- OUR STORY (one narrative per partner per space)
-- -----------------------------------------------------------------------------

create table if not exists public.stories (
  id              uuid primary key default gen_random_uuid(),
  bloom_space_id  uuid not null references public.bloom_spaces (id) on delete cascade,
  author_id       uuid not null references auth.users (id) on delete cascade,
  content         text not null default '',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (bloom_space_id, author_id)
);

drop trigger if exists stories_updated_at on public.stories;
create trigger stories_updated_at
  before update on public.stories
  for each row execute function public.set_updated_at();

comment on table public.stories is
  'Our Story — each partner writes one story per Bloom Space.';

create or replace function public.notify_partner_on_story()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_author_name text;
begin
  if tg_op = 'UPDATE' and old.content is not distinct from new.content then
    return new;
  end if;

  select coalesce(nickname, display_name, 'Your partner') into v_author_name
  from public.profiles where id = new.author_id;

  insert into public.notifications (bloom_space_id, user_id, type, message, metadata, link_path, actor_id)
  select
    new.bloom_space_id,
    m.user_id,
    'story_updated',
    v_author_name || ' updated their story',
    jsonb_build_object('story_id', new.id),
    '/our-story',
    new.author_id
  from public.bloom_space_members m
  join public.space_settings s on s.bloom_space_id = new.bloom_space_id
  where m.bloom_space_id = new.bloom_space_id
    and m.user_id <> new.author_id
    and s.partner_notifications_enabled = true;

  return new;
end;
$$;

drop trigger if exists stories_notify_partner on public.stories;
create trigger stories_notify_partner
  after insert or update on public.stories
  for each row execute function public.notify_partner_on_story();

-- -----------------------------------------------------------------------------
-- NOTES — add note vs quote (app notes page)
-- -----------------------------------------------------------------------------

alter table public.notes
  add column if not exists note_type public.note_type not null default 'note',
  add column if not exists quote_author text,
  add column if not exists color_theme text;

comment on column public.notes.note_type is 'note = sticky note; quote = inspirational quote card.';
comment on column public.notes.quote_author is 'Attribution when note_type = quote.';

-- -----------------------------------------------------------------------------
-- NOTIFICATIONS — deep-link metadata
-- -----------------------------------------------------------------------------

alter table public.notifications
  add column if not exists link_path text,
  add column if not exists actor_id uuid references auth.users (id) on delete set null;

-- -----------------------------------------------------------------------------
-- ADMIN RPCs — space lifecycle (admin-provisioned couples)
-- Creates auth users in SQL (no signup emails / rate limits).
-- -----------------------------------------------------------------------------

create extension if not exists "pgcrypto";

create or replace function public.admin_ensure_auth_user(
  p_email text,
  p_password text,
  p_display_name text
)
returns uuid
language plpgsql
security definer
set search_path = public, auth, extensions
as $$
declare
  v_user_id uuid;
  v_email text := lower(trim(p_email));
  v_name text := nullif(trim(p_display_name), '');
begin
  if not public.is_admin() then
    raise exception 'Admin access required';
  end if;

  if v_email is null or v_email = '' then
    raise exception 'Email required';
  end if;

  if p_password is null or length(p_password) < 6 then
    raise exception 'Password must be at least 6 characters';
  end if;

  select id into v_user_id
  from auth.users
  where lower(email) = v_email
  limit 1;

  if v_user_id is null then
    v_user_id := gen_random_uuid();

    insert into auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at,
      confirmation_token,
      email_change,
      email_change_token_new,
      recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000',
      v_user_id,
      'authenticated',
      'authenticated',
      v_email,
      crypt(p_password, gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      jsonb_build_object('display_name', coalesce(v_name, split_part(v_email, '@', 1))),
      now(),
      now(),
      '',
      '',
      '',
      ''
    );

    insert into auth.identities (
      id,
      user_id,
      identity_data,
      provider,
      provider_id,
      last_sign_in_at,
      created_at,
      updated_at
    ) values (
      gen_random_uuid(),
      v_user_id,
      jsonb_build_object('sub', v_user_id::text, 'email', v_email),
      'email',
      v_email,
      now(),
      now(),
      now()
    );
  else
    update auth.users
    set
      encrypted_password = crypt(p_password, gen_salt('bf')),
      updated_at = now()
    where id = v_user_id;
  end if;

  update public.profiles
  set
    display_name = coalesce(v_name, display_name),
    nickname = coalesce(v_name, nickname)
  where id = v_user_id;

  return v_user_id;
end;
$$;

revoke all on function public.admin_ensure_auth_user(text, text, text) from public;

create or replace function public.admin_create_bloom_space(
  p_name text,
  p_partner1_email text,
  p_partner1_name text,
  p_partner1_password text,
  p_partner2_email text,
  p_partner2_name text,
  p_partner2_password text,
  p_is_demo boolean default false,
  p_demo_slug text default null
)
returns public.bloom_spaces
language plpgsql
security definer
set search_path = public
as $$
declare
  v_space public.bloom_spaces;
  v_p1_id uuid;
  v_p2_id uuid;
begin
  if not public.is_admin() then
    raise exception 'Admin access required';
  end if;

  if lower(trim(p_partner1_email)) = lower(trim(p_partner2_email)) then
    raise exception 'Partner emails must be different';
  end if;

  if exists (
    select 1
    from public.bloom_space_members m
    join auth.users u on u.id = m.user_id
    where lower(u.email) in (
      lower(trim(p_partner1_email)),
      lower(trim(p_partner2_email))
    )
  ) then
    raise exception 'One of these emails is already assigned to another Bloom Space';
  end if;

  insert into public.bloom_spaces (name, created_by)
  values (trim(p_name), auth.uid())
  returning * into v_space;

  update public.space_settings
  set
    is_demo = coalesce(p_is_demo, false),
    demo_slug = nullif(trim(p_demo_slug), '')
  where bloom_space_id = v_space.id;

  v_p1_id := public.admin_ensure_auth_user(
    p_partner1_email, p_partner1_password, p_partner1_name
  );
  v_p2_id := public.admin_ensure_auth_user(
    p_partner2_email, p_partner2_password, p_partner2_name
  );

  if v_p1_id = v_p2_id then
    raise exception 'Partner emails must be different';
  end if;

  insert into public.bloom_space_members (bloom_space_id, user_id, role, partner_slot)
  values
    (v_space.id, v_p1_id, 'owner', 'partner1'),
    (v_space.id, v_p2_id, 'member', 'partner2')
  on conflict (bloom_space_id, user_id) do update
  set partner_slot = excluded.partner_slot, role = excluded.role;

  perform public.ensure_flower_balance(v_space.id, v_p1_id);
  perform public.ensure_flower_balance(v_space.id, v_p2_id);

  update public.profiles
  set active_bloom_space_id = v_space.id
  where id in (v_p1_id, v_p2_id);

  return v_space;
end;
$$;

create or replace function public.admin_delete_bloom_space(p_space_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Admin access required';
  end if;

  if exists (
    select 1 from public.space_settings
    where bloom_space_id = p_space_id and is_demo = true
  ) then
    raise exception 'Demo spaces cannot be deleted';
  end if;

  delete from public.bloom_spaces where id = p_space_id;
end;
$$;

-- Admin dashboard: list all spaces with partner emails (bypasses profile RLS)
create or replace function public.admin_list_spaces()
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_result jsonb;
begin
  if not public.is_admin() then
    raise exception 'Admin access required';
  end if;

  select coalesce(jsonb_agg(sub.row order by sub.created_at desc), '[]'::jsonb)
  into v_result
  from (
    select jsonb_build_object(
      'id', bs.id,
      'name', bs.name,
      'inviteCode', bs.invite_code,
      'createdAt', bs.created_at,
      'isDemo', coalesce(ss.is_demo, false),
      'demoSlug', ss.demo_slug,
      'partner1', jsonb_build_object(
        'id', p1.user_id,
        'name', coalesce(pr1.nickname, pr1.display_name, '—'),
        'email', coalesce(au1.email, '')
      ),
      'partner2', jsonb_build_object(
        'id', p2.user_id,
        'name', coalesce(pr2.nickname, pr2.display_name, '—'),
        'email', coalesce(au2.email, '')
      )
    ) as row,
    bs.created_at
    from public.bloom_spaces bs
    left join public.space_settings ss on ss.bloom_space_id = bs.id
    left join public.bloom_space_members p1
      on p1.bloom_space_id = bs.id and p1.partner_slot = 'partner1'
    left join public.bloom_space_members p2
      on p2.bloom_space_id = bs.id and p2.partner_slot = 'partner2'
    left join public.profiles pr1 on pr1.id = p1.user_id
    left join public.profiles pr2 on pr2.id = p2.user_id
    left join auth.users au1 on au1.id = p1.user_id
    left join auth.users au2 on au2.id = p2.user_id
  ) sub;

  return v_result;
end;
$$;

-- Platform-wide stats for admin dashboard
create or replace function public.admin_get_statistics()
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_result jsonb;
begin
  if not public.is_admin() then
    raise exception 'Admin access required';
  end if;

  select jsonb_build_object(
    'totalSpaces', (select count(*)::int from public.bloom_spaces),
    'demoSpaces', (
      select count(*)::int from public.space_settings where is_demo = true
    ),
    'totalPartners', (select count(*)::int from public.bloom_space_members),
    'totalMoments', (select count(*)::int from public.moments),
    'totalTasks', (select count(*)::int from public.tasks),
    'completedTasks', (
      select count(*)::int from public.tasks where status = 'done'
    ),
    'totalNotes', (select count(*)::int from public.notes),
    'totalGalleryImages', (select count(*)::int from public.gallery_images),
    'totalMessages', (select count(*)::int from public.messages),
    'totalNotifications', (select count(*)::int from public.notifications),
    'totalFlowerBalance', (
      select coalesce(sum(balance), 0)::int from public.flower_balances
    ),
    'totalLikes', (select count(*)::int from public.likes),
    'totalComments', (select count(*)::int from public.comments),
    'spaceBreakdown', coalesce((
      select jsonb_agg(breakdown.row order by breakdown.created_at desc)
      from (
        select jsonb_build_object(
          'id', bs.id,
          'name', bs.name,
          'isDemo', coalesce(ss.is_demo, false),
          'createdAt', bs.created_at,
          'partners', (
            select count(*)::int
            from public.bloom_space_members m
            where m.bloom_space_id = bs.id
          ),
          'moments', (
            select count(*)::int from public.moments mo where mo.bloom_space_id = bs.id
          ),
          'tasks', (
            select count(*)::int from public.tasks t where t.bloom_space_id = bs.id
          ),
          'messages', (
            select count(*)::int from public.messages msg where msg.bloom_space_id = bs.id
          ),
          'flowers', (
            select coalesce(sum(fb.balance), 0)::int
            from public.flower_balances fb
            where fb.bloom_space_id = bs.id
          )
        ) as row,
        bs.created_at
        from public.bloom_spaces bs
        left join public.space_settings ss on ss.bloom_space_id = bs.id
      ) breakdown
    ), '[]'::jsonb)
  ) into v_result;

  return v_result;
end;
$$;

-- Preview invite code (login page — no auth required)
create or replace function public.preview_invite_code(p_invite_code text)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_space public.bloom_spaces;
  v_member_count int;
  v_p1 jsonb;
  v_p2 jsonb;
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

  select jsonb_build_object(
    'userId', m.user_id,
    'name', coalesce(pr.nickname, pr.display_name, 'Partner 1'),
    'email', u.email,
    'occupied', m.user_id is not null
  ) into v_p1
  from public.bloom_space_members m
  left join public.profiles pr on pr.id = m.user_id
  left join auth.users u on u.id = m.user_id
  where m.bloom_space_id = v_space.id and m.partner_slot = 'partner1';

  select jsonb_build_object(
    'userId', m.user_id,
    'name', coalesce(pr.nickname, pr.display_name, 'Partner 2'),
    'email', u.email,
    'occupied', m.user_id is not null
  ) into v_p2
  from public.bloom_space_members m
  left join public.profiles pr on pr.id = m.user_id
  left join auth.users u on u.id = m.user_id
  where m.bloom_space_id = v_space.id and m.partner_slot = 'partner2';

  return jsonb_build_object(
    'spaceId', v_space.id,
    'spaceName', v_space.name,
    'inviteCode', v_space.invite_code,
    'memberCount', v_member_count,
    'isFull', v_member_count >= 2,
    'partner1', coalesce(v_p1, jsonb_build_object(
      'userId', null, 'name', 'Partner 1', 'email', null, 'occupied', false
    )),
    'partner2', coalesce(v_p2, jsonb_build_object(
      'userId', null, 'name', 'Partner 2', 'email', null, 'occupied', false
    ))
  );
end;
$$;

-- Extend join_bloom_space: assign partner_slot + flower balance
create or replace function public.join_bloom_space(
  p_invite_code text,
  p_partner_slot public.member_role default null
)
returns public.bloom_spaces
language plpgsql
security definer
set search_path = public
as $$
declare
  v_space public.bloom_spaces;
  v_member_count int;
  v_slot public.member_role;
  v_existing_slot public.member_role;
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

  select partner_slot into v_existing_slot
  from public.bloom_space_members
  where bloom_space_id = v_space.id and user_id = auth.uid();

  if v_existing_slot is not null then
    return v_space;
  end if;

  if v_member_count >= 2 then
    raise exception 'This Bloom Space is full — both partners are already registered';
  end if;

  if p_partner_slot is not null then
    if exists (
      select 1 from public.bloom_space_members
      where bloom_space_id = v_space.id
        and partner_slot = p_partner_slot
        and user_id <> auth.uid()
    ) then
      raise exception 'This partner slot is already taken';
    end if;
    v_slot := p_partner_slot;
  else
    v_slot := case when v_member_count = 0 then 'partner1' else 'partner2' end;
  end if;

  insert into public.bloom_space_members (bloom_space_id, user_id, role, partner_slot)
  values (
    v_space.id,
    auth.uid(),
    case when v_slot = 'partner1' then 'owner' else 'member' end,
    v_slot
  )
  on conflict (bloom_space_id, user_id) do update
  set partner_slot = excluded.partner_slot;

  perform public.ensure_flower_balance(v_space.id, auth.uid());

  update public.profiles
  set active_bloom_space_id = v_space.id
  where id = auth.uid();

  insert into public.notifications (bloom_space_id, user_id, type, message, link_path, actor_id)
  select
    v_space.id,
    m.user_id,
    'partner_joined',
    coalesce(p.nickname, p.display_name, 'Your partner') || ' joined your Bloom Space!',
    '/dashboard',
    auth.uid()
  from public.bloom_space_members m
  join public.profiles p on p.id = auth.uid()
  where m.bloom_space_id = v_space.id
    and m.user_id <> auth.uid();

  return v_space;
end;
$$;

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

  insert into public.bloom_space_members (bloom_space_id, user_id, role, partner_slot)
  values (v_space.id, auth.uid(), 'owner', 'partner1');

  perform public.ensure_flower_balance(v_space.id, auth.uid());

  update public.profiles
  set active_bloom_space_id = v_space.id
  where id = auth.uid();

  return v_space;
end;
$$;

-- Partner profile reads without RLS subquery churn (used by PostgREST embeds)
create or replace function public.users_share_bloom_space(p_user_a uuid, p_user_b uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.bloom_space_members m1
    join public.bloom_space_members m2 on m2.bloom_space_id = m1.bloom_space_id
    where m1.user_id = p_user_a
      and m2.user_id = p_user_b
  );
$$;

drop policy if exists "profiles_select_own_and_partner" on public.profiles;
create policy "profiles_select_own_and_partner"
  on public.profiles for select
  using (
    id = auth.uid()
    or public.users_share_bloom_space(auth.uid(), id)
  );

-- -----------------------------------------------------------------------------
-- ROW LEVEL SECURITY — new tables
-- -----------------------------------------------------------------------------

alter table public.admins enable row level security;
alter table public.space_settings enable row level security;
alter table public.flower_balances enable row level security;
alter table public.flower_transactions enable row level security;
alter table public.moments enable row level security;
alter table public.gallery_images enable row level security;
alter table public.likes enable row level security;
alter table public.comments enable row level security;
alter table public.messages enable row level security;
alter table public.stories enable row level security;

-- Admins: self-read only; mutations via security definer RPCs
drop policy if exists "admins_select_self" on public.admins;
create policy "admins_select_self"
  on public.admins for select
  using (id = auth.uid() or public.is_admin());

-- Bloom spaces: admins can manage all
drop policy if exists "bloom_spaces_admin_all" on public.bloom_spaces;
create policy "bloom_spaces_admin_all"
  on public.bloom_spaces for all
  using (public.is_admin())
  with check (public.is_admin());

-- Members: partners read co-members; admins read all
drop policy if exists "members_select_same_space" on public.bloom_space_members;
create policy "members_select_same_space"
  on public.bloom_space_members for select
  using (public.is_bloom_space_member(bloom_space_id));

drop policy if exists "members_admin_select" on public.bloom_space_members;
create policy "members_admin_select"
  on public.bloom_space_members for select
  using (public.is_admin());

-- Profiles: admins can read partner profiles for space management UI
drop policy if exists "profiles_admin_select" on public.profiles;
create policy "profiles_admin_select"
  on public.profiles for select
  using (public.is_admin());

-- Space settings
drop policy if exists "space_settings_select" on public.space_settings;
create policy "space_settings_select"
  on public.space_settings for select
  using (public.is_bloom_space_member(bloom_space_id) or public.is_admin());

drop policy if exists "space_settings_update" on public.space_settings;
create policy "space_settings_update"
  on public.space_settings for update
  using (public.is_bloom_space_member(bloom_space_id))
  with check (public.is_bloom_space_member(bloom_space_id));

-- Flower balances
drop policy if exists "flower_balances_select" on public.flower_balances;
create policy "flower_balances_select"
  on public.flower_balances for select
  using (public.is_bloom_space_member(bloom_space_id));

drop policy if exists "flower_transactions_select" on public.flower_transactions;
create policy "flower_transactions_select"
  on public.flower_transactions for select
  using (public.is_bloom_space_member(bloom_space_id));

-- Moments
drop policy if exists "moments_all_space" on public.moments;
create policy "moments_all_space"
  on public.moments for all
  using (public.is_bloom_space_member(bloom_space_id))
  with check (public.is_bloom_space_member(bloom_space_id));

-- Gallery
drop policy if exists "gallery_all_space" on public.gallery_images;
create policy "gallery_all_space"
  on public.gallery_images for all
  using (public.is_bloom_space_member(bloom_space_id))
  with check (public.is_bloom_space_member(bloom_space_id));

-- Likes
drop policy if exists "likes_all_space" on public.likes;
create policy "likes_all_space"
  on public.likes for all
  using (public.is_bloom_space_member(bloom_space_id))
  with check (user_id = auth.uid() and public.is_bloom_space_member(bloom_space_id));

-- Comments
drop policy if exists "comments_select_space" on public.comments;
create policy "comments_select_space"
  on public.comments for select
  using (public.is_bloom_space_member(bloom_space_id));

drop policy if exists "comments_insert_own" on public.comments;
create policy "comments_insert_own"
  on public.comments for insert
  with check (user_id = auth.uid() and public.is_bloom_space_member(bloom_space_id));

drop policy if exists "comments_update_own" on public.comments;
create policy "comments_update_own"
  on public.comments for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "comments_delete_own" on public.comments;
create policy "comments_delete_own"
  on public.comments for delete
  using (user_id = auth.uid());

-- Messages
drop policy if exists "messages_select_space" on public.messages;
create policy "messages_select_space"
  on public.messages for select
  using (public.is_bloom_space_member(bloom_space_id));

drop policy if exists "messages_insert_own" on public.messages;
create policy "messages_insert_own"
  on public.messages for insert
  with check (sender_id = auth.uid() and public.is_bloom_space_member(bloom_space_id));

-- Stories
drop policy if exists "stories_all_space" on public.stories;
create policy "stories_all_space"
  on public.stories for all
  using (public.is_bloom_space_member(bloom_space_id))
  with check (author_id = auth.uid() and public.is_bloom_space_member(bloom_space_id));

-- -----------------------------------------------------------------------------
-- STORAGE — avatars, moments, gallery (private, partner-readable)
-- -----------------------------------------------------------------------------

-- Safe UUID parse for storage path segments (avoids cast errors in RLS)
create or replace function public.storage_folder_uuid(p_name text, p_index int default 1)
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select case
    when coalesce((storage.foldername(p_name))[p_index], '') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    then ((storage.foldername(p_name))[p_index])::uuid
    else null
  end;
$$;

insert into storage.buckets (id, name, public)
values
  ('avatars', 'avatars', false),
  ('moment-photos', 'moment-photos', false),
  ('gallery-photos', 'gallery-photos', false)
on conflict (id) do nothing;

-- Avatars: user-owned folder
drop policy if exists "avatars_upload_own" on storage.objects;
create policy "avatars_upload_own"
  on storage.objects for insert
  with check (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

drop policy if exists "avatars_read_authenticated" on storage.objects;
drop policy if exists "avatars_read_space_partners" on storage.objects;
create policy "avatars_read_space_partners"
  on storage.objects for select
  using (
    bucket_id = 'avatars'
    and (
      auth.uid()::text = (storage.foldername(name))[1]
      or exists (
        select 1
        from public.bloom_space_members m1
        join public.bloom_space_members m2
          on m2.bloom_space_id = m1.bloom_space_id
        where m1.user_id = auth.uid()
          and m2.user_id::text = (storage.foldername(name))[1]
      )
    )
  );

-- Moment/gallery photos: space-scoped paths `{space_id}/{user_id}/...`
drop policy if exists "moment_photos_space" on storage.objects;
create policy "moment_photos_space"
  on storage.objects for all
  using (
    bucket_id = 'moment-photos'
    and public.is_bloom_space_member(public.storage_folder_uuid(name, 1))
  )
  with check (
    bucket_id = 'moment-photos'
    and public.is_bloom_space_member(public.storage_folder_uuid(name, 1))
    and auth.uid()::text = (storage.foldername(name))[2]
  );

drop policy if exists "gallery_photos_space" on storage.objects;
create policy "gallery_photos_space"
  on storage.objects for all
  using (
    bucket_id = 'gallery-photos'
    and public.is_bloom_space_member(public.storage_folder_uuid(name, 1))
  )
  with check (
    bucket_id = 'gallery-photos'
    and public.is_bloom_space_member(public.storage_folder_uuid(name, 1))
    and auth.uid()::text = (storage.foldername(name))[2]
  );

-- Single round-trip load for partner dashboard (avoids 13 parallel PostgREST calls)
create or replace function public.get_partner_space_data(p_space_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, auth
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  if not exists (
    select 1
    from public.bloom_space_members
    where bloom_space_id = p_space_id and user_id = v_uid
  ) then
    raise exception 'Not a member of this Bloom Space';
  end if;

  return jsonb_build_object(
    'members', coalesce((
      select jsonb_agg(jsonb_build_object(
        'user_id', m.user_id,
        'partner_slot', m.partner_slot,
        'profiles', jsonb_build_object(
          'id', p.id,
          'display_name', p.display_name,
          'nickname', p.nickname,
          'avatar_url', p.avatar_url
        )
      ) order by m.partner_slot)
      from public.bloom_space_members m
      left join public.profiles p on p.id = m.user_id
      where m.bloom_space_id = p_space_id
    ), '[]'::jsonb),
    'settings', (
      select to_jsonb(s) from public.space_settings s
      where s.bloom_space_id = p_space_id
    ),
    'flower_balances', coalesce((
      select jsonb_agg(to_jsonb(fb) order by fb.user_id)
      from public.flower_balances fb
      where fb.bloom_space_id = p_space_id
    ), '[]'::jsonb),
    'partner_nicknames', coalesce((
      select jsonb_agg(to_jsonb(pn) order by pn.giver_id)
      from public.partner_nicknames pn
      where pn.bloom_space_id = p_space_id
    ), '[]'::jsonb),
    'stories', coalesce((
      select jsonb_agg(to_jsonb(st) order by st.author_id)
      from public.stories st
      where st.bloom_space_id = p_space_id
    ), '[]'::jsonb),
    'moments', coalesce((
      select jsonb_agg(to_jsonb(mo) order by mo.created_at desc)
      from public.moments mo
      where mo.bloom_space_id = p_space_id
    ), '[]'::jsonb),
    'tasks', coalesce((
      select jsonb_agg(to_jsonb(t) order by t.sort_order)
      from public.tasks t
      where t.bloom_space_id = p_space_id
    ), '[]'::jsonb),
    'notes', coalesce((
      select jsonb_agg(to_jsonb(n) order by n.updated_at desc)
      from public.notes n
      where n.bloom_space_id = p_space_id
    ), '[]'::jsonb),
    'gallery_images', coalesce((
      select jsonb_agg(to_jsonb(g) order by g.captured_at desc nulls last, g.created_at desc)
      from public.gallery_images g
      where g.bloom_space_id = p_space_id
    ), '[]'::jsonb),
    'likes', coalesce((
      select jsonb_agg(to_jsonb(l))
      from public.likes l
      where l.bloom_space_id = p_space_id
    ), '[]'::jsonb),
    'comments', coalesce((
      select jsonb_agg(to_jsonb(c) order by c.created_at)
      from public.comments c
      where c.bloom_space_id = p_space_id
    ), '[]'::jsonb),
    'messages', coalesce((
      select jsonb_agg(to_jsonb(msg) order by msg.created_at)
      from public.messages msg
      where msg.bloom_space_id = p_space_id
    ), '[]'::jsonb),
    'notifications', coalesce((
      select jsonb_agg(to_jsonb(n) order by n.created_at desc)
      from public.notifications n
      where n.bloom_space_id = p_space_id and n.user_id = v_uid
    ), '[]'::jsonb)
  );
end;
$$;

comment on function public.get_partner_space_data(uuid) is
  'Partner dashboard: one JSON payload for all space-scoped app data.';

-- -----------------------------------------------------------------------------
-- GRANTS
-- -----------------------------------------------------------------------------

-- Tables created in this migration are not covered by 001's blanket grant.
grant usage on schema public to anon, authenticated;
grant all on all tables in schema public to authenticated;
grant all on all sequences in schema public to authenticated;

grant select on public.space_members to authenticated;
grant execute on function public.users_share_bloom_space(uuid, uuid) to authenticated;
grant execute on function public.create_bloom_space(text) to authenticated;
grant execute on function public.preview_invite_code(text) to anon, authenticated;
grant execute on function public.join_bloom_space(text, public.member_role) to authenticated;
grant execute on function public.join_bloom_space(text) to authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.gift_flowers(uuid, int, text) to authenticated;
grant execute on function public.flowers_per_4_tasks() to authenticated;
grant execute on function public.admin_list_spaces() to authenticated;
grant execute on function public.admin_get_statistics() to authenticated;
grant execute on function public.admin_create_bloom_space(text, text, text, text, text, text, text, boolean, text) to authenticated;
grant execute on function public.admin_delete_bloom_space(uuid) to authenticated;
grant execute on function public.get_partner_space_data(uuid) to authenticated;
