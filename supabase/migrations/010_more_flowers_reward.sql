-- Bump task-streak flower reward: 4 completed tasks → 25 flowers (was 10)
-- Matches AppDataContext.jsx FLOWERS_PER_4_TASKS

create or replace function public.flowers_per_4_tasks()
returns int
language sql
immutable
as $$ select 25; $$;
