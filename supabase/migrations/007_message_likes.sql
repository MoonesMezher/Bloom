-- Allow liking chat messages (run in Supabase SQL Editor if not using full setup)

alter type public.like_target add value if not exists 'message';
