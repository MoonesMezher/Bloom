-- Flower scores RPC, gift_flowers returns balances, partner last-seen heartbeat
-- Run in Supabase SQL Editor after prior migrations.

alter type public.like_target add value if not exists 'message';

alter table public.profiles
  add column if not exists last_seen_at timestamptz not null default now();

create or replace function public.heartbeat_presence(p_space_id uuid)
returns timestamptz
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_bloom_space_member(p_space_id) then
    raise exception 'Not a member of this Bloom Space';
  end if;

  update public.profiles
  set last_seen_at = now(), updated_at = now()
  where id = auth.uid();

  return (select last_seen_at from public.profiles where id = auth.uid());
end;
$$;

create or replace function public.get_flower_scores(p_space_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_partner_id uuid;
begin
  if not public.is_bloom_space_member(p_space_id) then
    raise exception 'Not a member of this Bloom Space';
  end if;

  perform public.ensure_flower_balance(p_space_id, v_uid);

  select m.user_id into v_partner_id
  from public.bloom_space_members m
  where m.bloom_space_id = p_space_id and m.user_id <> v_uid
  limit 1;

  if v_partner_id is not null then
    perform public.ensure_flower_balance(p_space_id, v_partner_id);
  end if;

  return jsonb_build_object(
    'flower_balances', coalesce((
      select jsonb_agg(to_jsonb(fb) order by fb.user_id)
      from public.flower_balances fb
      where fb.bloom_space_id = p_space_id
    ), '[]'::jsonb)
  );
end;
$$;

drop function if exists public.gift_flowers(uuid, int, text);

create or replace function public.gift_flowers(
  p_space_id uuid,
  p_amount int,
  p_message text default null
)
returns jsonb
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

  return jsonb_build_object(
    'transaction', to_jsonb(v_tx),
    'flower_balances', coalesce((
      select jsonb_agg(to_jsonb(fb) order by fb.user_id)
      from public.flower_balances fb
      where fb.bloom_space_id = p_space_id
    ), '[]'::jsonb)
  );
end;
$$;

grant execute on function public.heartbeat_presence(uuid) to authenticated;
grant execute on function public.get_flower_scores(uuid) to authenticated;
grant execute on function public.gift_flowers(uuid, int, text) to authenticated;
