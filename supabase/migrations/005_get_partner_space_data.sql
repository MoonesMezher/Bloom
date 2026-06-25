-- Run in Supabase SQL Editor if dashboard loads hang after login.
-- Adds one RPC that loads all partner space data in a single request.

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
          'avatar_url', p.avatar_url,
          'last_seen_at', p.last_seen_at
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

grant execute on function public.get_partner_space_data(uuid) to authenticated;

grant usage on schema public to anon, authenticated;
grant all on all tables in schema public to authenticated;
grant all on all sequences in schema public to authenticated;
